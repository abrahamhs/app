# MicrolinkVPN — Arquitectura y Decisiones Técnicas

## Diagrama de alto nivel

```
USUARIO
   │
   ▼
 CDN/DNS (Cloudflare opcional)
   │
   ▼
 NGINX (reverse proxy, SSL termination)
   ├───→ /api/*    → FastAPI (uvicorn, port 8001)
   │                  │
   │                  ▼
   │                MongoDB 7
   │
   └───→ /*         → React SPA estático
```

## Por qué cada decisión

### FastAPI (no Flask, Django, Node)
- **Async nativo** — escala mejor con I/O bound (MongoDB, SMTP)
- **Pydantic integrado** — validación + serialización OpenAPI gratis
- **Auto-documentación** en `/docs` y `/redoc`
- **Type hints** — menos bugs, mejor DX

### MongoDB (no PostgreSQL, MySQL, MariaDB)
- **Schemas flexibles** — ideal mientras el modelo evoluciona rápido
- **JSON nativo** — mapea 1:1 con la API JSON
- **Motor async** — perfecto con FastAPI
- **Single doc atomic ops** suficientes para este caso
- **Trade-off**: sin transacciones cross-doc (no necesario aquí)
- **Nota**: Si el usuario tiene MariaDB en producción, ver `docs/AUDIT.md` §15 para migración

### React 19 + CRA (no Next.js, Vite)
- CRA viene preconfigurado en la plataforma Emergent
- React 19 trae Server Components (no usados aquí pero compatible)
- **GAP**: Sin SSR — SEO depende de meta tags estáticos + JSON-LD (suficiente para este caso)
- **Migration path**: Mover a Next.js si se necesita SSR/SSG dynamic

### Tailwind + shadcn/ui (no MUI, Chakra)
- **Utility-first** — diseño custom sin pelear con un design system
- **shadcn/ui** — componentes accesibles (Radix) sin lock-in de dependencias
- **Bundle pequeño** — purga lo no usado
- **Tema consistente** — CSS variables en `index.css`

### JWT en localStorage (no cookies httpOnly)
- Decisión **trade-off**:
  - PRO: Simple, funciona con cualquier subdominio, sin CSRF
  - CON: Vulnerable a XSS (si hay vulnerabilidad XSS, token expuesto)
- **Mitigación**: Sin XSS conocido + CSP estricta en deploy + tokens de 30d (rotar permíso más corto)
- **Migration path**: Mover a httpOnly cookies + CSRF tokens si se quiere defensa en profundidad

### Polling (no WebSockets/SSE)
- **Decisión**: Polling cada 3-15s según dato
- **PRO**: Simple, sin estado en backend, funciona con load balancers
- **CON**: Latencia + tráfico innecesario
- **Migration path**: SSE para telemetría admin si se vuelve crítico

### Backend monolítico (server.py único)
- **Decisión MVP**: Todo en un archivo de ~870 LOC
- **PRO**: Fácil de entender, navegar, modificar
- **CON**: Cuando supere 1500 LOC, split en módulos (`routers/`, `models/`, `services/`)
- **Trigger de refactor**: Cuando un router tenga 200+ LOC propias

### Sin Redis
- **Decisión MVP**: Rate limit en memoria, sin cache
- **GAP conocido**: No funciona con múltiples workers uvicorn
- **Migration path**: Añadir Redis al docker-compose para rate limit, cache, sessions, pub/sub

## Flow detallado: Compra de plan

```
1. Usuario navega a /#servicios → Pricing.jsx llama plansApi.list()
2. Selecciona plan → onSelect(plan)
3. Si !user → openAuth('login') (modal)
4. Tras login → user state se actualiza
5. Click "Lo Quiero" → subsApi.purchase(plan.id)
6. Backend POST /api/subscriptions/purchase
   a. Valida JWT
   b. Busca plan en MongoDB
   c. Genera credenciales VPN (secrets.choice)
   d. Crea pin_doc con expires_at = now + duration_days
   e. Asocia owner_user_id = user._id
   f. Log activity
   g. Retorna PinInfo
7. Frontend muestra toast + redirige a /dashboard
8. Dashboard.jsx carga subsApi.mine() y subsApi.active()
9. Renderiza SubCard con credenciales
```

## Flow detallado: PIN client (sin login)

```
1. Usuario navega a /cliente/dashboard
2. ClienteDashboard.jsx checa localStorage.mlvpn_pin → si existe, autoload
3. Sino, muestra form de input PIN
4. Usuario ingresa MCR-XXXXXX → validatePin(code)
5. Backend GET /api/pines/{code}
   a. Busca por code (case-insensitive)
   b. Calcula days_left, status, consumo_pct
   c. Retorna PinInfo
6. Frontend muestra IdentityCard + MetricsRow + ConsumoBar + SesionesCard + ComprarPases
7. SesionesCard hace polling GET /api/pines/{code}/sesiones cada 10s
8. PIN data refresh cada 30s
9. Click "Mostrar QR" → Dialog con QRCodeCanvas value="microlink://token/{PIN}?t={token}"
10. Click "Descargar .ovpn" → lib/api.generateOvpnProfile() crea Blob + auto-download
```

## Flow detallado: Contacto con anti-spam

```
1. Usuario abre /contacto
2. Contact.jsx en mount:
   a. startTimeRef = Date.now()
   b. contactApi.getCaptcha() → {token: JWT(a=answer, exp=10m), question}
3. Usuario llena form (name/email/subject/message/captcha)
4. Submit → contactApi.submit({...form, captcha_token, captcha_answer, elapsed_ms, website: ""})
5. Backend POST /api/contact
   a. Honeypot check: if body.website → return {ok:true} falso
   b. Time-trap: if elapsed_ms < 2000 → 400
   c. Captcha: jwt.decode(captcha_token) → compara a == captcha_answer → 400 si no
   d. Rate limit: store[ip].push(now); if len > 5 in 1h → 429
   e. Insert contact_messages con email_sent=false
   f. log_activity('contact', ...)
   g. cfg = await get_smtp_config()  
   h. bg.add_task(send_contact_email_bg, cfg, doc)
   i. Return {ok:true, mock: !cfg.configured}
6. BackgroundTask ejecuta después de response:
   a. smtplib.SMTP(host,port) con starttls
   b. login + send_message
   c. Update contact_messages con email_sent=true/false
7. Frontend muestra pantalla de éxito + regenera captcha
```

## CORS y networking

- **Backend bind**: `0.0.0.0:8001` (escucha en todas las interfaces dentro del contenedor)
- **CORS**: `allow_origins=["*"]` + `allow_credentials=true` — **GAP en prod**, restringir a dominio
- **Frontend**: usa `REACT_APP_BACKEND_URL` env var (no hardcoded)
- **Nginx routing**: 
  - `/api/*` → `backend:8001` (proxy_pass)
  - `/*` → `frontend:80` (SPA con fallback index.html)

## Decisiones evitadas (anti-patterns)

- ❌ **No** se usa `npm` — siempre `yarn` (consistencia)
- ❌ **No** se hardcodea URL del backend en código — siempre env var
- ❌ **No** se modifican `.env` desde código — se asume gestión externa
- ❌ **No** se downgradea ningún package sin razón
- ❌ **No** se hace `pip install` directo en deploy — siempre `pip freeze > requirements.txt` primero
- ❌ **No** se usa Mongo `_id` ObjectId — todos UUIDv4 (compat con JSON puro)
- ❌ **No** se exponen secretos en frontend
- ❌ **No** se loguean passwords ni tokens
