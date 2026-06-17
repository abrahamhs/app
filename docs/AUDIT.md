# MicrolinkVPN — Auditoría Técnica Completa

> Documento de auditoría preparado para revisión por agentes IA (Gemini, Claude, GPT) o auditores humanos. Cubre arquitectura, código, seguridad, gaps conocidos y recomendaciones.

**Versión**: 2026.1.0  
**Fecha**: Junio 2026  
**Stack**: FastAPI + React + MongoDB  
**Estado**: MVP funcional con mocks documentados

---

## 📋 Índice

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Arquitectura](#2-arquitectura)
3. [Estructura de archivos](#3-estructura-de-archivos)
4. [Stack técnico (versiones)](#4-stack-técnico-versiones)
5. [Modelo de datos](#5-modelo-de-datos-mongodb)
6. [API endpoints](#6-api-endpoints)
7. [Autenticación y autorización](#7-autenticación-y-autorización)
8. [Sistema de PINs](#8-sistema-de-pins)
9. [Frontend: páginas y componentes](#9-frontend-páginas-y-componentes)
10. [Anti-spam (formulario contacto)](#10-anti-spam-formulario-de-contacto)
11. [SEO](#11-seo)
12. [Email/SMTP](#12-emailsmtp)
13. [Deployment](#13-deployment)
14. [Seguridad: estado y gaps](#14-seguridad-estado-y-gaps)
15. [Mocks y fallbacks](#15-mocks-y-fallbacks)
16. [Performance](#16-performance)
17. [Testing](#17-testing)
18. [Checklist de producción](#18-checklist-de-producción)
19. [Recomendaciones para el auditor](#19-recomendaciones-para-el-auditor)

---

## 1. Resumen ejecutivo

**MicrolinkVPN** es una aplicación full-stack que moderniza el sitio original microlinkvpn.com (WordPress, 2018) hacia un SaaS contemporáneo. Mantiene el contenido y el modelo de negocio del original (VPN con IP real de Venezuela) pero añade:

- **Landing interactivo** con detección IP del visitante, mapa global de servidores, calculadora de plan, FAQ optimizado
- **Panel cliente** dual: por PIN (sin registro) o por cuenta JWT
- **Panel admin** con telemetría real (psutil), generador de PINs, log de actividad, configuración SMTP y bandeja de mensajes
- **Formulario de contacto** con 4 capas anti-spam, sin exposición de email
- **SEO** optimizado para Google + crawlers IA (GPTBot, ClaudeBot, PerplexityBot)
- **Docker Compose** listo para deploy en VPS

### Cifras clave

- **~870 líneas** de Python en backend (`server.py`)
- **~3500 líneas** de JSX en frontend (componentes + páginas)
- **35+ endpoints** REST
- **8 colecciones** MongoDB
- **51/51 tests** backend pasando (última ronda automatizada)

---

## 2. Arquitectura

```
  ┌─────────────────────────────────────────────────────┐
  │                       BROWSER / CLIENT                       │
  │  ┌─────────────────┐  ┌─────────────────┐  ┌───────────────┐  │
  │  │ Landing (/)    │  │ Cliente (PIN) │  │ Admin Core    │  │
  │  └─────────────────┘  └─────────────────┘  └───────────────┘  │
  └────────────────────┬──────────────────────────────┘
                         │ HTTPS
                         ▼
  ┌───────────────────────────────────────────────────┐
  │                    NGINX (reverse proxy)                     │
  │     /api/* → backend:8001   |   /* → frontend SPA            │
  └──────────────┬─────────────────────────────┴───────────────┐
         │                                           │
         ▼                                           ▼
  ┌─────────────────┐                       ┌──────────────────┐
  │ FastAPI 0.110   │   Motor async         │ React 19 SPA    │
  │ Python 3.11     │────────────────────────│ Tailwind 3      │
  │ server.py       │                       │ shadcn/ui       │
  └───────────────┬─┘                       └──────────────────┘
         │
         ▼
  ┌─────────────────────┐
  │ MongoDB 7         │  Colecciones: users, plans, pins,
  │ (motor async)     │  sessions, activity, settings,
  └─────────────────────┘  contact_messages, status_checks
```

### Flujo de datos típico

1. **Compra de plan (usuario registrado)**:
   - Frontend: POST `/api/subscriptions/purchase` con `plan_id`
   - Backend: crea `pin_doc` con credenciales VPN aleatorias + asocia a `user_id`
   - Retorna `PinInfo` → frontend redirige a `/dashboard`

2. **Validación PIN (cliente sin cuenta)**:
   - Frontend: GET `/api/pines/{MCR-XXXXXX}`
   - Backend: busca pin, calcula `days_left` y `status`, retorna
   - Frontend muestra `IdentityCard`, `MetricsRow`, `ConsumoBar`, `SesionesCard`

3. **Contacto**:
   - Frontend: GET `/api/contact/captcha` → obtiene `{token, question}`
   - Usuario llena form
   - POST `/api/contact` con captcha_answer + elapsed_ms + honeypot
   - Backend valida 4 capas anti-spam → guarda + dispara email vía BackgroundTask

---

## 3. Estructura de archivos

```
/app
├── README.md
├── contracts.md                     # Contratos frontend/backend
├── docs/
│   ├── AUDIT.md                     # ESTE DOCUMENTO
│   ├── API.md                       # Referencia REST
│   ├── ARCHITECTURE.md              # Decisiones técnicas
│   └── SECURITY.md                  # Seguridad y gaps
├── backend/
│   ├── server.py                    # ~870 LOC, todo el backend
│   ├── requirements.txt
│   └── .env                         # MONGO_URL, JWT_SECRET, SMTP_*
├── frontend/
│   ├── public/
│   │   ├── index.html               # SEO meta tags + JSON-LD
│   │   ├── robots.txt               # GPTBot, ClaudeBot, Googlebot
│   │   ├── sitemap.xml
│   │   └── llms.txt                 # Estándar emergente para IA
│   └── src/
│       ├── App.js                   # Routing
│       ├── mock.js                  # Datos estáticos (planes legacy, FAQs, etc)
│       ├── context/AuthContext.jsx  # JWT auth state
│       ├── lib/api.js               # Axios + interceptors
│       ├── pages/
│       │   ├── Dashboard.jsx        # User registrado
│       │   ├── ClienteDashboard.jsx # PIN flow
│       │   ├── AdminDashboard.jsx   # Admin core
│       │   └── Contact.jsx          # Formulario
│       └── components/
│           ├── Navbar.jsx Hero.jsx UseCases.jsx Features.jsx
│           ├── InteractiveMap.jsx        # Mapa global 4 países
│           ├── PlanCalculator.jsx        # Quiz 3 pasos
│           ├── LiveActivity.jsx          # Toasts + counter
│           ├── IPDetectionCard.jsx       # ipapi.co
│           ├── Pricing.jsx Benefits.jsx Testimonials.jsx
│           ├── OpenVPN.jsx FAQ.jsx FAQJsonLd.jsx CTA.jsx Footer.jsx
│           ├── AuthDialog.jsx
│           └── ui/                       # shadcn/ui primitivas
├── deploy/                          # Docker Compose stack
│   ├── DEPLOY.md                    # Guía VPS paso a paso
│   ├── docker-compose.yml
│   ├── backend/Dockerfile
│   ├── frontend/Dockerfile
│   ├── nginx/conf.d/microlinkvpn.conf
│   └── .env.example
└── test_result.md                   # Resultados de tests automatizados
```

---

## 4. Stack técnico (versiones)

### Backend
| Paquete | Versión | Uso |
|---|---|---|
| Python | 3.11 | Runtime |
| fastapi | 0.110.1 | Framework HTTP |
| uvicorn | 0.25.0 | ASGI server |
| motor | 3.3.1 | MongoDB async client |
| pymongo | 4.5.0 | MongoDB sync (motor dep) |
| pydantic | >=2.6.4 | Validación + schemas |
| python-jose / pyjwt | >=2.10.1 | JWT |
| bcrypt | 4.1.3 | Hashing de passwords |
| psutil | 7.2.2 | Telemetría (CPU/RAM/disk) |
| email-validator | >=2.2.0 | EmailStr |

### Frontend
| Paquete | Versión | Uso |
|---|---|---|
| react | 19.0.0 | UI library |
| react-router-dom | 7.5.1 | Routing |
| axios | 1.8.4 | HTTP client |
| tailwindcss | 3.4.17 | CSS utility |
| lucide-react | 0.507.0 | Iconos |
| qrcode.react | 4.2.0 | QR generation |
| @radix-ui/* | varios | Primitivas shadcn |

### Database
- **MongoDB 7** (deploy con imagen `mongo:7`)
- **Sin replica set** (single node por simplicidad)

---

## 5. Modelo de datos (MongoDB)

Todas las colecciones usan `_id: str` (UUID v4). Datetimes como `isoformat()` UTC.

### `users`
```js
{
  _id: "uuid",
  email: "lowercase@example.com",
  password_hash: "$2b$12$...",   // bcrypt
  name: "Carlos Pérez",
  is_admin: false,
  created_at: "2026-01-15T10:30:00+00:00"
}
```

### `plans`
```js
{
  _id: "uuid",
  slug: "prepago-5d",
  name: "Prepago 5 Días",
  price: 2.75,
  period: "/ 5 días",
  description: "...",
  features: ["Acceso para 2 usuarios", ...],
  category: "prepaid" | "recharge" | "membership",
  badge: "Popular" | null,
  duration_days: 5,
  data_limit_mb: null | int,
  grupo: "5-DIAS"
}
```

### `pins` (credenciales VPN)
```js
{
  _id: "uuid",
  code: "MCR-A1B2C3",            // formato: MCR-[A-Z0-9]{6}
  token: "random_url_safe",       // 12 chars
  plan_id: "uuid",
  plan_name: "Prepago 5 Días",
  grupo: "5-DIAS",
  duration_days: 5,
  data_limit_mb: null,
  data_used_mb: 0,
  vpn_username: "mlv-xxxxxxxx",   // mlv- + 8 chars
  vpn_password: "14char_random",
  created_at: ISO,
  expires_at: ISO,                // created_at + duration_days
  sesion_activa: false,
  owner_user_id: "uuid" | null    // null = prepago sin cuenta
}
```

### `sessions`
```js
{
  _id: "uuid",
  pin_code: "MCR-A1B2C3",
  grupo: "5-DIAS",
  ip: "186.95.142.21",
  server: "MLV-01-CCS",
  rx_mb: 234.5,
  tx_mb: 89.2,
  started_at: ISO,
  ended_at: ISO | null,           // null = sesión activa
  duration_min: 120
}
```

### `activity` (log)
```js
{
  _id: "uuid",
  type: "pin_gen" | "contact" | "settings" | "system",
  message: "PIN generado MCR-XXXXX",
  pin_code: "MCR-XXXXX" | null,
  timestamp: ISO
}
```

### `settings` (singleton)
```js
{
  _id: "smtp",
  host: "smtp.gmail.com",
  port: 587,
  user: "...@gmail.com",
  password: "app_password",       // ⚠️ Plain text - ver Seguridad
  from_email: "noreply@...",
  to_email: "soporte@...",
  enabled: true,
  updated_at: ISO
}
```

### `contact_messages`
```js
{
  _id: "uuid",
  name: "...",
  email: "sender@example.com",
  subject: "...",
  message: "...",
  ip: "x.x.x.x",
  user_agent: "...",
  created_at: ISO,
  email_sent: false,
  email_status: "pending" | "enviado" | "<error>",
  email_sent_at: ISO | null,
  read: false
}
```

### Índices recomendados (no creados automáticamente)
```js
db.users.createIndex({email: 1}, {unique: true})
db.pins.createIndex({code: 1}, {unique: true})
db.pins.createIndex({owner_user_id: 1, expires_at: -1})
db.sessions.createIndex({pin_code: 1, started_at: -1})
db.sessions.createIndex({ended_at: 1})
db.activity.createIndex({timestamp: -1})
db.contact_messages.createIndex({created_at: -1, read: 1})
```

---

## 6. API endpoints

Todos prefijados con `/api`. Ver [`docs/API.md`](API.md) para detalles completos.

### Public
| Method | Path | Descripción |
|---|---|---|
| GET | `/api/` | Health check |
| GET | `/api/plans` o `/api/planes` | Lista de planes |
| GET | `/api/pines/{pin}` | Detalle de PIN |
| GET | `/api/pines/{pin}/sesiones` | Histórico sesiones |
| GET | `/api/contact/captcha` | Captcha matemático firmado |
| POST | `/api/contact` | Enviar mensaje (4 anti-spam) |

### Auth (JWT Bearer)
| Method | Path | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registro |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Usuario actual |
| PUT | `/api/auth/profile` | Actualizar nombre |
| POST | `/api/auth/change-password` | Cambiar password |

### User
| Method | Path | Descripción |
|---|---|---|
| POST | `/api/subscriptions/purchase` | Comprar plan (genera PIN) |
| GET | `/api/subscriptions` | Mis suscripciones |
| GET | `/api/subscriptions/active` | Suscripción activa |

### Admin (is_admin=true)
| Method | Path | Descripción |
|---|---|---|
| POST | `/api/admin/pines/generar` | Generar N PINs |
| GET | `/api/admin/pines` | Listar todos los PINs |
| GET | `/api/conexiones` | Sesiones activas |
| GET | `/api/admin/telemetria` | CPU/RAM/disk via psutil |
| GET | `/api/admin/actividad` | Log de actividad |
| GET/PUT | `/api/admin/settings/smtp` | Config SMTP |
| POST | `/api/admin/settings/smtp/test` | Email de prueba |
| GET | `/api/admin/mensajes` | Bandeja contacto |
| POST | `/api/admin/mensajes/{id}/read` | Marcar leído |
| DELETE | `/api/admin/mensajes/{id}` | Borrar mensaje |

---

## 7. Autenticación y autorización

### Esquema JWT
- **Algoritmo**: HS256
- **Expiración**: 30 días
- **Secret**: `JWT_SECRET` env var (crítico, debe rotarse)
- **Claims**: `{sub: user_id, exp, iat}`
- **Transporte**: header `Authorization: Bearer <token>`
- **Storage frontend**: `localStorage.mlvpn_token`

### Hashing de passwords
- **bcrypt** con default rounds (12)
- Mínimo 6 caracteres (validación Pydantic)

### Roles
- `is_admin: bool` en `users` document
- Dependency `require_admin` que valida + lanza 403 si no admin
- **Sin RBAC granular** — solo usuario o admin

### Captcha (contact form)
- Token JWT separado con claim `{a: answer, exp: now + 10min}`
- Validado server-side al enviar form

---

## 8. Sistema de PINs

### Formato
- **Patrón**: `MCR-` + 6 caracteres `[A-Z0-9]` (~2.000 millones de combinaciones)
- **Ejemplos**: `MCR-A1B2C3`, `MCR-UEV997`

### Generación
- `secrets.choice(string.ascii_uppercase + string.digits)` (seguro criptográficamente)
- Sin verificación de unicidad explícita — colisión improbable
- **GAP**: No hay `unique: true` index en `pins.code`

### Activación
- `expires_at = created_at + duration_days` (al momento de creación, no al primer uso)
- **Trade-off**: más simple pero el usuario "pierde" tiempo si tarda en usar el PIN

### Credenciales VPN
- `vpn_username`: `mlv-` + 8 chars random alfanumérico
- `vpn_password`: 14 chars random alfanumérico
- Generados con `secrets` (CSPRNG)

---

## 9. Frontend: páginas y componentes

### Rutas (React Router 7)
```jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/cliente/dashboard" element={<ClienteDashboard />} />
  <Route path="/admin/admin-core" element={<AdminDashboard />} />
  <Route path="/contacto" element={<Contact />} />
</Routes>
```

### Home (`/`)
Secciones en orden:
1. **Hero** (con `IPDetectionCard` vía ipapi.co)
2. **UseCases** (6 tarjetas)
3. **InteractiveMap** (4 servidores: Caracas, Miami, Madrid, Frankfurt)
4. **Features** (stats + 4 features)
5. **PlanCalculator** (quiz 3 pasos)
6. **Pricing** (tabs prepago/registrado + membresía)
7. **Benefits** (4 beneficios alternados con imágenes Unsplash)
8. **OpenVPN** (mock phone + "Próximamente" Android+WireGuard)
9. **Testimonials** (carrusel 6 testimonios)
10. **FAQ** (8 preguntas con Schema.org FAQPage)
11. **CTA** + Footer

Elementos flotantes:
- `LiveActivity` (counter en vivo + toasts de compras mock)
- `AuthDialog` (modal login/register)
- `FAQJsonLd` (script JSON-LD dinámico)

### ClienteDashboard (`/cliente/dashboard`)
- Input PIN → validación → carga de datos
- Componentes: `IdentityCard`, `MetricsRow` (latencia mock), `ConsumoBar`, `SesionesCard` (SWR 10s), `ComprarPases`
- Modal QR con `QRCodeCanvas` (data: `microlink://token/{PIN}?t={token}`)
- Botón descarga `.ovpn` (template generado client-side)

### AdminDashboard (`/admin/admin-core`)
Layout 3 columnas:
- **Col 1-2**: `RadarConexiones`, `GeneradorPines`, `MensajesContacto`
- **Col 3**: `TelemetriaPanel`, `SmtpSettings`, `ActividadReciente`
- **KPI Strip** arriba: Rx/Tx hoy, conexiones activas, IP servidor
- Auto-refresh: telemetría 3s, conexiones 5s, actividad 10s, mensajes 15s

### Contact (`/contacto`)
Layout 2 columnas:
- **Izquierda**: info de contacto + CTAs panel cliente
- **Derecha**: formulario con captcha matemático

---

## 10. Anti-spam (formulario de contacto)

Cuatro capas independientes que deben pasar todas:

### Capa 1: Honeypot
- Campo `<input name="website">` invisible (`absolute -left-[9999px]`, `tabIndex=-1`, `autoComplete=off`)
- Si tiene valor → backend responde `{ok: true}` falso (no inserta, no envía)
- Bots automáticos lo llenan, humanos no

### Capa 2: Time-trap
- Frontend trackea `startTimeRef = Date.now()` al montar
- Envia `elapsed_ms` en el payload
- Backend rechaza si `< 2000ms` (400)
- Detiene bots rápidos

### Capa 3: Captcha matemático
- `GET /api/contact/captcha` retorna `{token: JWT, question: "¿Cuánto es 7 + 3?"}`
- JWT contiene `{a: answer, exp: 10 min}`
- Frontend muestra pregunta, usuario llena respuesta
- Backend decodifica JWT y compara con `captcha_answer`
- Si falla, retorna 400 + frontend regenera captcha

### Capa 4: Rate limit
- Diccionario en memoria `{ip: [timestamps]}`
- Máximo 5 mensajes/hora por IP
- Si excede, retorna 429
- **GAP**: En memoria, no persistente entre restarts; no funciona con múltiples workers

### Validaciones de input (Pydantic)
- `name`: 2-80 chars
- `email`: EmailStr (valida formato)
- `subject`: 3-120 chars
- `message`: 10-3000 chars

---

## 11. SEO

### Meta tags (index.html)
- Title optimizado (~70 chars)
- Description (~160 chars)
- Keywords (legacy, baja prioridad pero presentes)
- Canonical URL
- hreflang `es`, `es-VE`, `x-default`
- Open Graph (og:type, og:image, og:locale)
- Twitter Card (summary_large_image)
- `robots: index, follow, max-snippet:-1, max-image-preview:large`

### JSON-LD Schema.org
- **Organization** (con sameAs, contactPoint)
- **Service** (con offers de cada plan + aggregateRating)
- **WebSite**
- **FAQPage** (dinámico, generado desde mock.js)

### Archivos en `/public`
- `robots.txt` — permite explícitamente: GPTBot, ChatGPT-User, OAI-SearchBot, PerplexityBot, ClaudeBot, Google-Extended, anthropic-ai, cohere-ai, Bytespider
- `sitemap.xml` — anclas principales del site
- `llms.txt` — **estándar emergente para crawlers IA** (markdown estructurado con info factual, tabla comparativa contra NordVPN, precios, tecnología)

### Performance hints
- `preconnect` a fonts.googleapis.com, fonts.gstatic.com
- `dns-prefetch` a ipapi.co, images.unsplash.com

### Semántica HTML
- `<html lang="es">`
- Jerarquía H1 → H2 → H3 correcta
- FAQ usa microdata `itemScope itemType="https://schema.org/FAQPage"`

---

## 12. Email/SMTP

### Flujo
1. Usuario envía form → backend valida
2. Guarda `contact_messages` con `email_sent: false, email_status: "pending"`
3. `BackgroundTasks.add_task(send_contact_email_bg, cfg, doc)`
4. Función async invoca `send_smtp_sync()` (smtplib bloqueante en thread)
5. Actualiza el doc con `email_sent` y `email_status`

### Configuración
**Prioridad**: DB settings > env vars > defaults
- `host`: default `smtp.gmail.com`
- `port`: default `587` (STARTTLS)
- `user`: Gmail address
- `password`: App password (16 chars sin espacios)
- `from_email`: remitente visible
- `to_email`: destino (default `soporte@microlinkvpn.com`)

### Implementación
```python
ctx = ssl.create_default_context()
with smtplib.SMTP(host, port, timeout=15) as s:
    s.starttls(context=ctx)
    s.login(user, password)
    s.send_message(msg)
```
- HTML + plain-text alternative
- Header `Reply-To` configurado al email del remitente del form (responder directamente)

### Modo Mock
Si `cfg.configured` es false (sin user/password), log warning + retorna falso "enviado". El mensaje queda en MongoDB y el admin lo ve.

---

## 13. Deployment

Ver [`deploy/DEPLOY.md`](../deploy/DEPLOY.md) completo.

### Resumen Docker Compose
```yaml
services:
  mongo:     # imagen mongo:7, volúmenes persistentes
  backend:   # FastAPI build, depende de mongo
  frontend:  # multi-stage build, sirve con nginx interno
  nginx:     # reverse proxy, expone 80/443 
  certbot:   # Let's Encrypt auto-renewal
```

### Ports
- **80/443** (nginx) — únicos puertos públicos
- **8001** (backend) — solo red interna `mlvpn-net`
- **27017** (mongo) — solo red interna
- **Compatible con Plex** (Plex usa 32400, no se toca)

### Seguridad básica del nginx config
- HTTP → HTTPS redirect 301
- TLSv1.2 + TLSv1.3
- HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- `client_max_body_size 10M`

### Backups
Script cron diario sugerido en DEPLOY.md (mongodump con compresión gzip)

---

## 14. Seguridad: estado y gaps

Ver [`docs/SECURITY.md`](SECURITY.md) para detalles. Resumen:

### ✅ Implementado
- bcrypt para passwords (round 12)
- JWT con secret en env var (no en código)
- CORS configurado (aunque permisivo, ver gap)
- Anti-spam multicapa
- SSL termination en nginx (en deploy)
- HTTPS-only en producción
- Headers de seguridad básicos (deploy nginx)
- Validación estricta con Pydantic
- Inputs sanitizados (Pydantic + EmailStr)
- Admin route guard server-side (`require_admin`)
- Admin route guard client-side (redirect si no admin)
- Honeypot + time-trap + captcha + rate limit en contact

### ⚠️ Gaps conocidos

| Gap | Severidad | Recomendación |
|---|---|---|
| Password SMTP en plain text en MongoDB | **MEDIA** | Cifrar con `cryptography.fernet` antes de persistir |
| CORS `allow_origins=["*"]` con `allow_credentials=true` | **MEDIA** | Restringir a dominio específico en prod |
| Rate limit en memoria (no distribuido) | BAJA | Usar Redis o slowapi |
| Sin CSRF protection | BAJA | JWT en localStorage mitiga; agregar SameSite cookies si se mueve a cookies |
| Admin password por defecto `admin123` | **ALTA** si no se cambia | DEPLOY.md instruye cambiarlo |
| Sin renovación de JWT (30 días fijo) | BAJA | Implementar refresh tokens |
| Sin index unique en `users.email` / `pins.code` | BAJA | Crear índices al startup |
| Sin lockout después de N intentos de login | BAJA | Agregar contador en `users` |
| Sin 2FA | BAJA | Opcional para admin |
| Sin logging de auditoría detallado | BAJA | Añadir log de logins, cambios de password |
| `mongo_url` sin auth (default sandbox) | **ALTA en prod** | En Docker Compose, mongo aislada por red, pero añadir auth ideal |
| Variables sensibles en .env sin cifrado at-rest | MEDIA | Usar secrets manager en prod (Vault, AWS SM) |

---

## 15. Mocks y fallbacks

Esta sección es **crítica para el auditor** — lista todos los puntos donde el código no representa la realidad de producción:

| Mock | Ubicación | Reemplazo en prod |
|---|---|---|
| **Latencia del mapa** (28-150ms con random) | `InteractiveMap.jsx` `liveLatency` | Real ping desde el cliente o telemetría del servidor VPN |
| **Usuarios conectados por servidor** | `mock.js` `venezuelaServers` + drift | Consulta real al servidor OpenVPN/WireGuard |
| **Contador global en vivo** (1247 ± drift) | `LiveActivity.jsx` | Conteo real de sesiones activas |
| **Toasts de actividad reciente** | `mock.js` `liveActivities` + rotación | Cola Redis de eventos reales |
| **MetricsRow latencia/tráfico** (cliente dashboard) | `ClienteDashboard.jsx` | Datos reales del agente VPN |
| **TELEMETRIA_FALLBACK** (CPU/RAM/disk) | `AdminDashboard.jsx` | Solo se usa si psutil falla; en deploy real psutil reporta del contenedor |
| **Server IP** (`186.95.142.10`) | `server.py` `telemetria()` hardcoded | Detectar IP pública del host |
| **Demo sessions seeded** | `seed_demo_data()` | Quitar en producción o detrás de flag |
| **Admin por defecto** `admin@microlinkvpn.com/admin123` | `seed_admin()` | Eliminar tras primer admin real |
| **Pago no integrado** | `Pricing.jsx`+`subscriptions/purchase` | Integrar Stripe/Binance/AirTM/PayPal |
| **OpenVPN .ovpn template** | `lib/api.js` `generateOvpnProfile()` | Cert real firmado por CA del servidor |
| **SMTP en modo log** si no configurado | `server.py` `send_smtp_sync()` | Configurar Gmail App Password desde panel admin |
| **IP detection** ipapi.co (rate-limited 1000/d) | `IPDetectionCard.jsx` | Considerar proxy interno o ipinfo.io de pago |
| **PIN aleatorio sin colisión check** | `server.py` `gen_pin_code()` | Añadir verificación previa o usar transactions |

---

## 16. Performance

### Backend
- FastAPI async — Motor (MongoDB driver) también async
- Sin caching explícito — cada request lee de Mongo
- `psutil.cpu_percent(interval=0.2)` — único punto bloqueante (200ms)
- BackgroundTasks para SMTP — no bloquea response
- **Sin paginación** en list endpoints (limit hardcoded 200-500)

### Frontend
- React 19 — Sin SSR (es CRA SPA)
- **Bundle size**: no medido, estimado >500KB (Tailwind + Radix + lucide + qrcode)
- Cache de estáticos en nginx (1y immutable)
- Polling intervals (cliente): 10s sesiones, 30s PIN refresh
- Polling intervals (admin): 3s telemetría, 5s conexiones, 10s actividad, 15s mensajes
- **GAP**: Sin debouncing, sin SWR/React Query — polling agresivo

### MongoDB
- Sin índices custom — colecciones pequeñas por ahora
- En producción con volúmen alto, **crear índices listados en §5**

---

## 17. Testing

### Backend (automated)
- Última ronda: **51/51 tests pasando** (deep_testing_backend_v2)
- Cobertura: auth completo, plans, subscriptions, PINs, admin endpoints, contact (post-implementación)
- Stack: pytest + httpx

### Frontend (manual)
- Pruebas visuales con `screenshot_tool` (Playwright)
- Flujos validados: registro, compra plan, PIN cliente, admin login + generación PINs, formulario contacto

### Cobertura faltante
- Tests unitarios de helpers (`gen_pin_code`, `calc_pin_info`, captcha JWT)
- Tests E2E formales (Cypress/Playwright)
- Tests de carga (k6/locust)
- Tests de seguridad (OWASP ZAP, Burp)

---

## 18. Checklist de producción

Antes de lanzar a usuarios reales:

### Crítico (⛔ BLOCKERS)
- [ ] Cambiar admin por defecto (`admin@microlinkvpn.com` / `admin123`)
- [ ] Rotar `JWT_SECRET` y `MONGO_URL` con valores fuertes
- [ ] Añadir auth a MongoDB (incluso si está aislada por red)
- [ ] Configurar SMTP real (Gmail App Password + DNS SPF/DKIM/DMARC)
- [ ] Restringir CORS `allow_origins` al dominio específico
- [ ] HTTPS forzado (Let's Encrypt configurado en deploy/)
- [ ] Cifrar password SMTP en MongoDB con Fernet/age
- [ ] Backups automáticos de MongoDB (cron diario)
- [ ] Eliminar seed `seed_demo_data()` o ocultar tras `ENV=development`
- [ ] Crear índices unique en `users.email` y `pins.code`
- [ ] Integrar pasarela de pago real (Stripe/Binance Pay)
- [ ] Implementar generación .ovpn real con certificados firmados por CA propia

### Importante
- [ ] Rate limiting distribuido (Redis)
- [ ] Logging a archivo + rotation (logrotate)
- [ ] Monitoring (Prometheus + Grafana o UptimeRobot mínimo)
- [ ] Alertas en errores 5xx
- [ ] Variables sensibles en secrets manager (no en .env plano)
- [ ] Implementar refresh tokens
- [ ] Lockout después de 5 intentos fallidos de login

### Deseable
- [ ] 2FA para admin
- [ ] Cifrado at-rest de credenciales VPN en MongoDB
- [ ] Servidor de WireGuard real (en desarrollo)
- [ ] App Android nativa (en desarrollo)
- [ ] Internacionalización (i18n) si se quiere atender EN/PT
- [ ] PWA capabilities + service worker
- [ ] SSR/SSG para mejor SEO (Next.js)
- [ ] CDN para imagenes (Cloudflare Images)
- [ ] WAF (Cloudflare gratuito)
- [ ] CSP headers

---

## 19. Recomendaciones para el auditor

Si eres **Gemini AI** (u otro agente) auditando este código, te sugiero el siguiente orden:

### Fase 1 — Lectura general (15 min)
1. Lee este documento (`docs/AUDIT.md`) completo
2. Lee `README.md` y `contracts.md`
3. Escánea el árbol de archivos

### Fase 2 — Backend (30 min)
1. `backend/server.py` — lee de arriba a abajo (es un solo archivo, todo el backend)
2. Identifica el flujo de cada endpoint (puedes usar el índice de §6)
3. Revisa las dependencias en `requirements.txt` por CVEs conocidos

### Fase 3 — Frontend (30 min)
1. `frontend/src/App.js` para entender el routing
2. `frontend/src/lib/api.js` para entender el cliente HTTP
3. `frontend/src/context/AuthContext.jsx` para auth state
4. Páginas principales: `Contact.jsx`, `AdminDashboard.jsx`, `ClienteDashboard.jsx`
5. Componentes de interés: `IPDetectionCard`, `LiveActivity`, `PlanCalculator`

### Fase 4 — Deploy y seguridad (20 min)
1. `deploy/docker-compose.yml`
2. `deploy/nginx/conf.d/microlinkvpn.conf`
3. `docs/SECURITY.md`

### Preguntas específicas a evaluar
- ¿Hay alguna inyección posible en queries Mongo? (Pydantic protege bastante)
- ¿El JWT secret está expuesto en algun log?
- ¿Hay race conditions en `gen_pin_code()` con generación masiva?
- ¿El frontend almacena el JWT en lugar seguro? (localStorage — ¿debería ser httpOnly cookie?)
- ¿El rate limit funciona correctamente con múltiples workers uvicorn? (NO)
- ¿La configuración SMTP password se filtra alguna vez en logs? (no por diseño, pero verificar)
- ¿La generación .ovpn client-side expone alguna info sensible? (es solo template mock)
- ¿Hay riesgo XSS en `dangerouslySetInnerHTML` del FAQJsonLd? (JSON.stringify previene)
- ¿Los endpoints admin están correctamente protegidos? (`require_admin` dependency)
- ¿El honeypot del contact form puede ser bypassed? (campo HTML estándar, bot sofisticado podría)

### Output esperado del auditor
Un reporte estructurado en formato:
```
[CRÍTICO] - {N} hallazgos
[ALTO]    - {N} hallazgos  
[MEDIO]   - {N} hallazgos
[BAJO]    - {N} hallazgos
[INFO]    - {N} observaciones
```
Con CWE/OWASP refs cuando aplique.

---

## Contacto del proyecto

- **Repositorio**: (privado por ahora)
- **Mantenedor**: MicrolinkVPN team
- **Documentación viva**: este archivo se actualiza con cada release
