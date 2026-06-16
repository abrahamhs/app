from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import secrets
import string
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta, timezone
import uuid
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'microlinkvpn')]

JWT_SECRET = os.environ.get('JWT_SECRET', 'microlinkvpn-dev-secret-change-me')
JWT_ALG = 'HS256'
JWT_EXP_DAYS = 30

app = FastAPI()
api = APIRouter(prefix='/api')
security = HTTPBearer(auto_error=False)


# ===== Models =====
class UserPublic(BaseModel):
    id: str
    email: str
    name: str
    created_at: str


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=2)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    token: str
    user: UserPublic


class Plan(BaseModel):
    id: str
    slug: str
    name: str
    price: float
    period: str
    description: str
    features: List[str]
    category: str  # prepaid | recharge | membership
    badge: Optional[str] = None
    duration_days: int
    data_limit_mb: Optional[int] = None


class Subscription(BaseModel):
    id: str
    user_id: str
    plan_id: str
    plan_name: str
    plan_price: float
    vpn_username: str
    vpn_password: str
    status: str  # active | expired
    started_at: str
    expires_at: str
    data_used_mb: int = 0
    data_limit_mb: Optional[int] = None
    days_left: int = 0


class PurchaseIn(BaseModel):
    plan_id: str


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2)


class PasswordChange(BaseModel):
    old_password: str
    new_password: str = Field(min_length=6)


# ===== Helpers =====
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()


def verify_password(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode(), h.encode())
    except Exception:
        return False


def make_token(user_id: str) -> str:
    payload = {
        'sub': user_id,
        'exp': datetime.now(timezone.utc) + timedelta(days=JWT_EXP_DAYS),
        'iat': datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def gen_vpn_credentials():
    user = 'mlv-' + ''.join(secrets.choice(string.ascii_lowercase + string.digits) for _ in range(8))
    pwd = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(14))
    return user, pwd


def public_user(u: dict) -> UserPublic:
    return UserPublic(id=u['_id'], email=u['email'], name=u['name'], created_at=u['created_at'])


async def get_current_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> dict:
    if not creds:
        raise HTTPException(status_code=401, detail='Not authenticated')
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALG])
        uid = payload.get('sub')
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail='Invalid token')
    u = await db.users.find_one({'_id': uid})
    if not u:
        raise HTTPException(status_code=401, detail='User not found')
    return u


def sub_to_model(s: dict) -> Subscription:
    expires_at = datetime.fromisoformat(s['expires_at'])
    now = datetime.now(timezone.utc)
    days_left = max(0, (expires_at - now).days)
    status_v = 'active' if expires_at > now else 'expired'
    return Subscription(
        id=s['_id'],
        user_id=s['user_id'],
        plan_id=s['plan_id'],
        plan_name=s['plan_name'],
        plan_price=s['plan_price'],
        vpn_username=s['vpn_username'],
        vpn_password=s['vpn_password'],
        status=status_v,
        started_at=s['started_at'],
        expires_at=s['expires_at'],
        data_used_mb=s.get('data_used_mb', 0),
        data_limit_mb=s.get('data_limit_mb'),
        days_left=days_left,
    )


# ===== Seed plans =====
SEED_PLANS = [
    {'slug': 'prepago-2d', 'name': 'Prepago 2 Días', 'price': 1.75, 'period': '/ 48h',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': None,
     'duration_days': 2, 'data_limit_mb': None,
     'features': ['Acceso para 1 usuario', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'prepago-5d', 'name': 'Prepago 5 Días', 'price': 2.75, 'period': '/ 5 días',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': 'Popular',
     'duration_days': 5, 'data_limit_mb': None,
     'features': ['Acceso para 2 usuarios', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'prepago-30d', 'name': 'Prepago 30 Días', 'price': 8.95, 'period': '/ mes',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': None,
     'duration_days': 30, 'data_limit_mb': None,
     'features': ['Acceso para 1 usuario', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'recarga-mensual', 'name': 'Crédito Mensual', 'price': 8.95, 'period': '/ mes',
     'description': '0% de ahorro', 'category': 'recharge', 'badge': None,
     'duration_days': 30, 'data_limit_mb': None,
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'recarga-semestral', 'name': 'Crédito Semestral', 'price': 7.16, 'period': '/ 6 meses',
     'description': '20% de ahorro · $42.95 total', 'category': 'recharge', 'badge': 'Recomendado',
     'duration_days': 180, 'data_limit_mb': None,
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'recarga-anual', 'name': 'Crédito Anual', 'price': 5.82, 'period': '/ año',
     'description': '35% de ahorro · $69.95 total', 'category': 'recharge', 'badge': 'Mejor Valor',
     'duration_days': 365, 'data_limit_mb': None,
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'membresia-30gb', 'name': 'Membresía 30 GB', 'price': 12.0, 'period': '/ 3 meses',
     'description': 'Ideal para el router WiFi de tu Datáfono', 'category': 'membership', 'badge': None,
     'duration_days': 90, 'data_limit_mb': 30 * 1024,
     'features': ['30 GB de datos o 3 Meses', 'Panel de control para auditar',
                  'Velocidad de 1 Mb/s', 'Usuario y contraseña aleatorio cada 3 meses']},
]


async def seed_plans():
    for p in SEED_PLANS:
        existing = await db.plans.find_one({'slug': p['slug']})
        if existing:
            await db.plans.update_one({'_id': existing['_id']}, {'$set': p})
        else:
            doc = {**p, '_id': str(uuid.uuid4())}
            await db.plans.insert_one(doc)


# ===== Routes =====
@api.get('/')
async def root():
    return {'service': 'MicrolinkVPN API', 'status': 'ok'}


@api.post('/auth/register', response_model=TokenOut)
async def register(body: RegisterIn):
    existing = await db.users.find_one({'email': body.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail='Email ya registrado')
    user_doc = {
        '_id': str(uuid.uuid4()),
        'email': body.email.lower(),
        'password_hash': hash_password(body.password),
        'name': body.name.strip(),
        'created_at': datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    return TokenOut(token=make_token(user_doc['_id']), user=public_user(user_doc))


@api.post('/auth/login', response_model=TokenOut)
async def login(body: LoginIn):
    u = await db.users.find_one({'email': body.email.lower()})
    if not u or not verify_password(body.password, u['password_hash']):
        raise HTTPException(status_code=401, detail='Credenciales inválidas')
    return TokenOut(token=make_token(u['_id']), user=public_user(u))


@api.get('/auth/me', response_model=UserPublic)
async def me(user=Depends(get_current_user)):
    return public_user(user)


@api.put('/auth/profile', response_model=UserPublic)
async def update_profile(body: ProfileUpdate, user=Depends(get_current_user)):
    await db.users.update_one({'_id': user['_id']}, {'$set': {'name': body.name.strip()}})
    user['name'] = body.name.strip()
    return public_user(user)


@api.post('/auth/change-password')
async def change_password(body: PasswordChange, user=Depends(get_current_user)):
    if not verify_password(body.old_password, user['password_hash']):
        raise HTTPException(status_code=400, detail='Contraseña actual incorrecta')
    await db.users.update_one({'_id': user['_id']}, {'$set': {'password_hash': hash_password(body.new_password)}})
    return {'ok': True}


@api.get('/plans', response_model=List[Plan])
async def list_plans():
    plans = await db.plans.find().to_list(100)
    return [Plan(id=p['_id'], slug=p['slug'], name=p['name'], price=p['price'], period=p['period'],
                 description=p['description'], features=p['features'], category=p['category'],
                 badge=p.get('badge'), duration_days=p['duration_days'],
                 data_limit_mb=p.get('data_limit_mb')) for p in plans]


@api.post('/subscriptions/purchase', response_model=Subscription)
async def purchase(body: PurchaseIn, user=Depends(get_current_user)):
    plan = await db.plans.find_one({'_id': body.plan_id})
    if not plan:
        raise HTTPException(status_code=404, detail='Plan no encontrado')
    username, password = gen_vpn_credentials()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=plan['duration_days'])
    sub = {
        '_id': str(uuid.uuid4()),
        'user_id': user['_id'],
        'plan_id': plan['_id'],
        'plan_name': plan['name'],
        'plan_price': plan['price'],
        'vpn_username': username,
        'vpn_password': password,
        'started_at': now.isoformat(),
        'expires_at': expires.isoformat(),
        'data_used_mb': 0,
        'data_limit_mb': plan.get('data_limit_mb'),
    }
    await db.subscriptions.insert_one(sub)
    return sub_to_model(sub)


@api.get('/subscriptions', response_model=List[Subscription])
async def my_subscriptions(user=Depends(get_current_user)):
    subs = await db.subscriptions.find({'user_id': user['_id']}).sort('started_at', -1).to_list(200)
    return [sub_to_model(s) for s in subs]


@api.get('/subscriptions/active', response_model=Optional[Subscription])
async def my_active_subscription(user=Depends(get_current_user)):
    now_iso = datetime.now(timezone.utc).isoformat()
    sub = await db.subscriptions.find_one(
        {'user_id': user['_id'], 'expires_at': {'$gt': now_iso}},
        sort=[('expires_at', -1)],
    )
    if not sub:
        return None
    return sub_to_model(sub)


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event('startup')
async def startup():
    await seed_plans()
    logger.info('Plans seeded')


@app.on_event('shutdown')
async def shutdown():
    client.close()
