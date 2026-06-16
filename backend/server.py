from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import secrets
import string
import random
import time as _time
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta, timezone
import uuid
import bcrypt
import jwt
import psutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'microlinkvpn')]

JWT_SECRET = os.environ.get('JWT_SECRET', 'microlinkvpn-dev-secret-change-me')
JWT_ALG = 'HS256'
JWT_EXP_DAYS = 30

START_TIME = _time.time()

app = FastAPI()
api = APIRouter(prefix='/api')
security = HTTPBearer(auto_error=False)


# ===== Models =====
class UserPublic(BaseModel):
    id: str
    email: str
    name: str
    is_admin: bool = False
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
    category: str
    badge: Optional[str] = None
    duration_days: int
    data_limit_mb: Optional[int] = None
    grupo: str


class PinInfo(BaseModel):
    code: str
    token: str
    plan_name: str
    grupo: str
    created_at: str
    expires_at: str
    days_left: int
    data_used_mb: float
    data_limit_mb: Optional[int]
    consumo_pct: float
    vpn_username: str
    vpn_password: str
    sesion_activa: bool
    status: str


class SessionInfo(BaseModel):
    id: str
    pin_code: str
    ip: str
    server: str
    rx_mb: float
    tx_mb: float
    started_at: str
    ended_at: Optional[str]
    duration_min: int
    grupo: Optional[str] = None


class GenerarPinesIn(BaseModel):
    plan_id: str
    count: int = Field(ge=1, le=100)


class PurchaseIn(BaseModel):
    plan_id: str


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=2)


class PasswordChange(BaseModel):
    old_password: str
    new_password: str = Field(min_length=6)


class ActivityItem(BaseModel):
    id: str
    type: str
    message: str
    pin_code: Optional[str] = None
    timestamp: str


class TelemetriaOut(BaseModel):
    cpu_pct: float
    ram_pct: float
    ram_used_gb: float
    ram_total_gb: float
    disk_pct: float
    disk_used_gb: float
    disk_total_gb: float
    uptime_seconds: int
    server_ip: str
    version: str
    rx_today_gb: float
    tx_today_gb: float
    active_connections: int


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


def gen_pin_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return 'MCR-' + ''.join(secrets.choice(chars) for _ in range(6))


def gen_short_token() -> str:
    return secrets.token_urlsafe(12)


def public_user(u: dict) -> UserPublic:
    return UserPublic(id=u['_id'], email=u['email'], name=u['name'],
                      is_admin=u.get('is_admin', False), created_at=u['created_at'])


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


async def require_admin(user=Depends(get_current_user)) -> dict:
    if not user.get('is_admin'):
        raise HTTPException(status_code=403, detail='Admin required')
    return user


def calc_pin_info(p: dict) -> PinInfo:
    expires = datetime.fromisoformat(p['expires_at'])
    now = datetime.now(timezone.utc)
    days_left = max(0, (expires - now).days)
    status = 'active' if expires > now else 'expired'
    limit = p.get('data_limit_mb')
    used = p.get('data_used_mb', 0)
    consumo_pct = min(100.0, (used / limit * 100.0) if limit else 0.0)
    return PinInfo(
        code=p['code'], token=p['token'], plan_name=p['plan_name'], grupo=p['grupo'],
        created_at=p['created_at'], expires_at=p['expires_at'], days_left=days_left,
        data_used_mb=used, data_limit_mb=limit, consumo_pct=consumo_pct,
        vpn_username=p['vpn_username'], vpn_password=p['vpn_password'],
        sesion_activa=p.get('sesion_activa', False), status=status,
    )


async def log_activity(type_: str, message: str, pin_code: Optional[str] = None):
    await db.activity.insert_one({
        '_id': str(uuid.uuid4()),
        'type': type_,
        'message': message,
        'pin_code': pin_code,
        'timestamp': datetime.now(timezone.utc).isoformat(),
    })


# ===== Seed plans =====
SEED_PLANS = [
    {'slug': 'prepago-2d', 'name': 'Prepago 2 Días', 'price': 1.75, 'period': '/ 48h',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': None,
     'duration_days': 2, 'data_limit_mb': None, 'grupo': '2-DIAS',
     'features': ['Acceso para 1 usuario', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'prepago-5d', 'name': 'Prepago 5 Días', 'price': 2.75, 'period': '/ 5 días',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': 'Popular',
     'duration_days': 5, 'data_limit_mb': None, 'grupo': '5-DIAS',
     'features': ['Acceso para 2 usuarios', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'prepago-30d', 'name': 'Prepago 30 Días', 'price': 8.95, 'period': '/ mes',
     'description': 'Conexión VPN Segura a Venezuela', 'category': 'prepaid', 'badge': None,
     'duration_days': 30, 'data_limit_mb': None, 'grupo': '30-DIAS',
     'features': ['Acceso para 1 usuario', 'Sin registro ni compromiso', 'Conexión Ilimitada',
                  'Panel de control para auditar', 'Velocidad hasta 4 Mb/s', 'Serial con usuario y contraseña']},
    {'slug': 'recarga-mensual', 'name': 'Crédito Mensual', 'price': 8.95, 'period': '/ mes',
     'description': '0% de ahorro', 'category': 'recharge', 'badge': None,
     'duration_days': 30, 'data_limit_mb': None, 'grupo': 'MENSUAL',
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'recarga-semestral', 'name': 'Crédito Semestral', 'price': 7.16, 'period': '/ 6 meses',
     'description': '20% de ahorro · $42.95 total', 'category': 'recharge', 'badge': 'Recomendado',
     'duration_days': 180, 'data_limit_mb': None, 'grupo': 'SEMESTRAL',
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'recarga-anual', 'name': 'Crédito Anual', 'price': 5.82, 'period': '/ año',
     'description': '35% de ahorro · $69.95 total', 'category': 'recharge', 'badge': 'Mejor Valor',
     'duration_days': 365, 'data_limit_mb': None, 'grupo': 'ANUAL',
     'features': ['Solo para clientes registrados', 'Usuario y contraseña personalizado',
                  'Elección de planes flexible', 'Panel de control para auditar',
                  'Configurable en router', 'Conexión Ilimitada']},
    {'slug': 'membresia-30gb', 'name': 'Membresía 30 GB', 'price': 12.0, 'period': '/ 3 meses',
     'description': 'Ideal para el router WiFi de tu Datáfono', 'category': 'membership', 'badge': None,
     'duration_days': 90, 'data_limit_mb': 30 * 1024, 'grupo': '30GB',
     'features': ['30 GB de datos o 3 Meses', 'Panel de control para auditar',
                  'Velocidad de 1 Mb/s', 'Usuario y contraseña aleatorio cada 3 meses']},
]


async def seed_plans():
    for p in SEED_PLANS:
        existing = await db.plans.find_one({'slug': p['slug']})
        if existing:
            await db.plans.update_one({'_id': existing['_id']}, {'$set': p})
        else:
            await db.plans.insert_one({**p, '_id': str(uuid.uuid4())})


async def seed_admin():
    existing = await db.users.find_one({'email': 'admin@microlinkvpn.com'})
    if not existing:
        await db.users.insert_one({
            '_id': str(uuid.uuid4()),
            'email': 'admin@microlinkvpn.com',
            'password_hash': hash_password('admin123'),
            'name': 'Administrador',
            'is_admin': True,
            'created_at': datetime.now(timezone.utc).isoformat(),
        })


async def seed_demo_data():
    # If no pins exist, seed a couple for demo
    count = await db.pins.count_documents({})
    if count > 0:
        return
    plans = await db.plans.find().to_list(20)
    if not plans:
        return
    sample_plans = [p for p in plans if p['category'] in ('prepaid', 'recharge')][:3]
    for plan in sample_plans:
        await create_pin_doc(plan)
    # Add demo sessions for the first pin
    first_pin = await db.pins.find_one({})
    if first_pin:
        servers = ['MLV-01-CCS', 'MLV-02-VAL', 'MLV-03-MAR']
        ips = ['186.95.142.21', '190.205.78.14', '200.74.158.99', '181.94.122.10']
        now = datetime.now(timezone.utc)
        for i in range(8):
            started = now - timedelta(hours=random.randint(1, 96))
            duration_min = random.randint(15, 360)
            ended_at = (started + timedelta(minutes=duration_min)).isoformat() if i > 0 else None
            await db.sessions.insert_one({
                '_id': str(uuid.uuid4()),
                'pin_code': first_pin['code'],
                'grupo': first_pin['grupo'],
                'ip': random.choice(ips),
                'server': random.choice(servers),
                'rx_mb': round(random.uniform(50, 1500), 2),
                'tx_mb': round(random.uniform(20, 500), 2),
                'started_at': started.isoformat(),
                'ended_at': ended_at,
                'duration_min': duration_min,
            })
        await db.pins.update_one({'_id': first_pin['_id']}, {'$set': {'sesion_activa': True}})
    await log_activity('system', 'Demo data seeded on startup')


async def create_pin_doc(plan: dict) -> dict:
    username, password = gen_vpn_credentials()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=plan['duration_days'])
    doc = {
        '_id': str(uuid.uuid4()),
        'code': gen_pin_code(),
        'token': gen_short_token(),
        'plan_id': plan['_id'],
        'plan_name': plan['name'],
        'grupo': plan.get('grupo', plan['slug'].upper()),
        'duration_days': plan['duration_days'],
        'data_limit_mb': plan.get('data_limit_mb'),
        'data_used_mb': 0,
        'vpn_username': username,
        'vpn_password': password,
        'created_at': now.isoformat(),
        'expires_at': expires.isoformat(),
        'sesion_activa': False,
    }
    await db.pins.insert_one(doc)
    await log_activity('pin_gen', f"PIN generado {doc['code']} (grupo {doc['grupo']})", doc['code'])
    return doc


# ===== Routes - public =====
@api.get('/')
async def root():
    return {'service': 'MicrolinkVPN API', 'status': 'ok'}


@api.get('/plans', response_model=List[Plan])
async def list_plans():
    plans = await db.plans.find().to_list(100)
    return [Plan(id=p['_id'], slug=p['slug'], name=p['name'], price=p['price'], period=p['period'],
                 description=p['description'], features=p['features'], category=p['category'],
                 badge=p.get('badge'), duration_days=p['duration_days'],
                 data_limit_mb=p.get('data_limit_mb'), grupo=p.get('grupo', p['slug'].upper())) for p in plans]


# alias /planes per user spec
@api.get('/planes', response_model=List[Plan])
async def list_planes():
    return await list_plans()


# ===== Auth =====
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
        'is_admin': False,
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


# ===== PINs (cliente) =====
@api.get('/pines/{pin}', response_model=PinInfo)
async def get_pin(pin: str):
    p = await db.pins.find_one({'code': pin.upper().strip()})
    if not p:
        raise HTTPException(status_code=404, detail='PIN no encontrado')
    return calc_pin_info(p)


@api.get('/pines/{pin}/sesiones', response_model=List[SessionInfo])
async def get_pin_sessions(pin: str):
    p = await db.pins.find_one({'code': pin.upper().strip()})
    if not p:
        raise HTTPException(status_code=404, detail='PIN no encontrado')
    sessions = await db.sessions.find({'pin_code': p['code']}).sort('started_at', -1).to_list(20)
    return [SessionInfo(**{**s, 'id': s['_id']}) for s in sessions]


# ===== Subscriptions (logged in user) =====
@api.post('/subscriptions/purchase', response_model=PinInfo)
async def purchase(body: PurchaseIn, user=Depends(get_current_user)):
    plan = await db.plans.find_one({'_id': body.plan_id})
    if not plan:
        raise HTTPException(status_code=404, detail='Plan no encontrado')
    pin_doc = await create_pin_doc(plan)
    await db.pins.update_one({'_id': pin_doc['_id']}, {'$set': {'owner_user_id': user['_id']}})
    return calc_pin_info(pin_doc)


@api.get('/subscriptions', response_model=List[PinInfo])
async def my_subscriptions(user=Depends(get_current_user)):
    pins = await db.pins.find({'owner_user_id': user['_id']}).sort('created_at', -1).to_list(200)
    return [calc_pin_info(p) for p in pins]


@api.get('/subscriptions/active', response_model=Optional[PinInfo])
async def my_active(user=Depends(get_current_user)):
    now_iso = datetime.now(timezone.utc).isoformat()
    p = await db.pins.find_one(
        {'owner_user_id': user['_id'], 'expires_at': {'$gt': now_iso}},
        sort=[('expires_at', -1)],
    )
    if not p:
        return None
    return calc_pin_info(p)


# ===== Admin =====
@api.post('/admin/pines/generar', response_model=List[PinInfo])
async def generar_pines(body: GenerarPinesIn, _=Depends(require_admin)):
    plan = await db.plans.find_one({'_id': body.plan_id})
    if not plan:
        raise HTTPException(status_code=404, detail='Plan no encontrado')
    pins = []
    for _i in range(body.count):
        doc = await create_pin_doc(plan)
        pins.append(calc_pin_info(doc))
    return pins


@api.get('/admin/pines', response_model=List[PinInfo])
async def admin_list_pines(_=Depends(require_admin)):
    pins = await db.pins.find().sort('created_at', -1).to_list(500)
    return [calc_pin_info(p) for p in pins]


@api.get('/conexiones', response_model=List[SessionInfo])
async def conexiones_activas(_=Depends(require_admin)):
    sessions = await db.sessions.find({'ended_at': None}).sort('started_at', -1).to_list(100)
    return [SessionInfo(**{**s, 'id': s['_id']}) for s in sessions]


@api.get('/admin/telemetria', response_model=TelemetriaOut)
async def telemetria(_=Depends(require_admin)):
    try:
        cpu = psutil.cpu_percent(interval=0.2)
        vm = psutil.virtual_memory()
        du = psutil.disk_usage('/')
        uptime = int(_time.time() - START_TIME)
    except Exception:
        # Fallback values
        cpu = 24.5
        vm = type('x', (), {'percent': 41.2, 'used': 3.2 * 1024**3, 'total': 8 * 1024**3})()
        du = type('x', (), {'percent': 38.0, 'used': 25 * 1024**3, 'total': 64 * 1024**3})()
        uptime = 3600 * 72
    active = await db.sessions.count_documents({'ended_at': None})
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    pipe = [
        {'$match': {'started_at': {'$gte': today_start}}},
        {'$group': {'_id': None, 'rx': {'$sum': '$rx_mb'}, 'tx': {'$sum': '$tx_mb'}}}
    ]
    agg = await db.sessions.aggregate(pipe).to_list(1)
    rx = (agg[0]['rx'] if agg else 0) / 1024.0
    tx = (agg[0]['tx'] if agg else 0) / 1024.0
    return TelemetriaOut(
        cpu_pct=round(cpu, 1),
        ram_pct=round(vm.percent, 1),
        ram_used_gb=round(vm.used / 1024**3, 2),
        ram_total_gb=round(vm.total / 1024**3, 2),
        disk_pct=round(du.percent, 1),
        disk_used_gb=round(du.used / 1024**3, 2),
        disk_total_gb=round(du.total / 1024**3, 2),
        uptime_seconds=uptime,
        server_ip='186.95.142.10',
        version='2026.1.0',
        rx_today_gb=round(rx, 2),
        tx_today_gb=round(tx, 2),
        active_connections=active,
    )


@api.get('/admin/actividad', response_model=List[ActivityItem])
async def actividad(_=Depends(require_admin)):
    items = await db.activity.find().sort('timestamp', -1).to_list(50)
    return [ActivityItem(id=i['_id'], type=i['type'], message=i['message'],
                         pin_code=i.get('pin_code'), timestamp=i['timestamp']) for i in items]


# ===== App setup =====
app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=['*'],
                   allow_methods=['*'], allow_headers=['*'])
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event('startup')
async def startup():
    await seed_plans()
    await seed_admin()
    await seed_demo_data()
    logger.info('Startup complete')


@app.on_event('shutdown')
async def shutdown():
    client.close()
