# MicrolinkVPN — API Reference

> Referencia completa de la API REST. Todos los endpoints usan el prefijo `/api`.

Base URL: `https://www.microlinkvpn.com/api` (producción) o `http://localhost:8001/api` (dev)

**Content-Type**: `application/json` (excepto donde se indique)  
**Auth**: Bearer JWT en header `Authorization: Bearer <token>` cuando se indique

---

## Conventions

- IDs: UUID v4 string
- Timestamps: ISO-8601 UTC
- Errores: `{"detail": "mensaje"}` con HTTP status apropiado
- Validaciones: 422 con detalle Pydantic; semantics: 400/401/403/404/429/500

---

## Health

### `GET /api/`
```json
{"service": "MicrolinkVPN API", "status": "ok"}
```

---

## Plans

### `GET /api/plans` · alias `GET /api/planes`
Lista pública de planes ofrecidos.

**Response**:
```json
[
  {
    "id": "uuid",
    "slug": "prepago-5d",
    "name": "Prepago 5 Días",
    "price": 2.75,
    "period": "/ 5 días",
    "description": "Conexión VPN Segura a Venezuela",
    "features": ["Acceso para 2 usuarios", "..."],
    "category": "prepaid",
    "badge": "Popular",
    "duration_days": 5,
    "data_limit_mb": null,
    "grupo": "5-DIAS"
  }
]
```

---

## Auth

### `POST /api/auth/register`
```json
{"email": "user@example.com", "password": "min6chars", "name": "Carlos P."}
```

**Response 200**:
```json
{
  "token": "eyJ...",
  "user": {"id": "uuid", "email": "...", "name": "...", "is_admin": false, "created_at": "..."}
}
```

**Errors**: 400 (email duplicado), 422 (validación)

### `POST /api/auth/login`
```json
{"email": "...", "password": "..."}
```
Same response as register. **401** en credenciales inválidas.

### `GET /api/auth/me` 🔒
Retorna el usuario actual basado en JWT.

### `PUT /api/auth/profile` 🔒
```json
{"name": "Nuevo nombre"}
```

### `POST /api/auth/change-password` 🔒
```json
{"old_password": "...", "new_password": "min6"}
```
**400** si old_password incorrecta.

---

## Pines (público)

### `GET /api/pines/{pin}`
Valida y retorna info del PIN. **404** si no existe.

**Path param**: `pin` formato `MCR-[A-Z0-9]{6}` (case-insensitive)

**Response**:
```json
{
  "code": "MCR-A1B2C3",
  "token": "...",
  "plan_name": "Prepago 5 Días",
  "grupo": "5-DIAS",
  "created_at": "...",
  "expires_at": "...",
  "days_left": 4,
  "data_used_mb": 0,
  "data_limit_mb": null,
  "consumo_pct": 0,
  "vpn_username": "mlv-xxxxxxxx",
  "vpn_password": "...",
  "sesion_activa": false,
  "status": "active"
}
```

### `GET /api/pines/{pin}/sesiones`
Histórico de sesiones (max 20) ordenado desc por `started_at`.

---

## Contact (anti-spam)

### `GET /api/contact/captcha`
Genera captcha matemático firmado JWT.

**Response**:
```json
{"token": "eyJ...", "question": "¿Cuánto es 7 + 3?"}
```

El token expira en 10 minutos.

### `POST /api/contact`
Envía mensaje pasando 4 capas anti-spam.

**Body**:
```json
{
  "name": "Juan P.",
  "email": "juan@test.com",
  "subject": "Asunto",
  "message": "Mínimo 10 caracteres",
  "captcha_token": "<del GET /contact/captcha>",
  "captcha_answer": 10,
  "elapsed_ms": 3500,
  "website": ""
}
```

**Validaciones**:
- `website` debe estar vacío (honeypot) — si tiene valor, retorna `{ok: true}` falso
- `elapsed_ms` >= 2000 (time-trap)
- `captcha_token` válido y respuesta correcta
- Máximo 5 mensajes/hora por IP

**Response 200**:
```json
{"ok": true, "message": "Mensaje recibido...", "mock": true}
```
`mock: true` indica SMTP no configurado.

**Errors**: 400 (anti-spam), 422 (validación), 429 (rate limit)

---

## Subscriptions (user) 🔒

### `POST /api/subscriptions/purchase`
Compra plan, genera PIN con credenciales VPN.
```json
{"plan_id": "uuid"}
```
Response: `PinInfo` (mismo schema que `GET /api/pines/{pin}`)

### `GET /api/subscriptions`
Lista de PINs del usuario actual ordenado por `created_at desc`.

### `GET /api/subscriptions/active`
PIN activo más reciente o `null`.

---

## Admin 👑 (requiere is_admin)

### `POST /api/admin/pines/generar`
```json
{"plan_id": "uuid", "count": 5}
```
Genera N PINs (1-100). Retorna array de PinInfo.

### `GET /api/admin/pines`
Lista todos los PINs (max 500) desc por `created_at`.

### `GET /api/conexiones`
Sesiones activas (con `ended_at: null`).

### `GET /api/admin/telemetria`
Telemetría del servidor vía psutil.
```json
{
  "cpu_pct": 24.5,
  "ram_pct": 41.2,
  "ram_used_gb": 3.2,
  "ram_total_gb": 8,
  "disk_pct": 38,
  "disk_used_gb": 25,
  "disk_total_gb": 64,
  "uptime_seconds": 86400,
  "server_ip": "186.95.142.10",
  "version": "2026.1.0",
  "rx_today_gb": 0.5,
  "tx_today_gb": 0.2,
  "active_connections": 1
}
```

### `GET /api/admin/actividad`
Log de eventos (max 50) ordenado desc.

### `GET/PUT /api/admin/settings/smtp`

**GET response**:
```json
{
  "host": "smtp.gmail.com",
  "port": 587,
  "user": "...",
  "password_set": true,
  "from_email": "...",
  "to_email": "soporte@microlinkvpn.com",
  "enabled": true,
  "configured": true
}
```
(El password nunca se retorna)

**PUT body**:
```json
{
  "host": "smtp.gmail.com",
  "port": 587,
  "user": "...",
  "password": "...",
  "from_email": "...",
  "to_email": "...",
  "enabled": true
}
```
`password` opcional — si vacío, mantiene el anterior.

### `POST /api/admin/settings/smtp/test`
Envía email de prueba al `to_email`. **400** si SMTP no configurado.

### `GET /api/admin/mensajes`
Bandeja de contactos (max 200) desc por fecha.

### `POST /api/admin/mensajes/{id}/read`
Marca mensaje como leído.

### `DELETE /api/admin/mensajes/{id}`
Borra mensaje.

---

## Códigos de estado comunes

| Código | Significado |
|---|---|
| 200 | OK |
| 400 | Validación de negocio fallida |
| 401 | No autenticado (sin/JWT inválido) |
| 403 | Autenticado pero sin permisos (no admin) |
| 404 | Recurso no encontrado |
| 422 | Validación Pydantic falla |
| 429 | Rate limit excedido (solo /contact) |
| 500 | Error interno (SMTP, DB, etc.) |
