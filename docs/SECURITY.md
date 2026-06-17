# MicrolinkVPN — Consideraciones de Seguridad

> Este documento detalla la postura de seguridad actual, gaps identificados y mitigaciones.

## Modelo de amenazas

### Activos protegidos
1. **Credenciales VPN** (usernames + passwords) en `pins.vpn_username/password`
2. **Datos de usuarios** (email, name) en `users`
3. **JWT secret** — si filtrado, atacante puede forjar tokens
4. **MongoDB connection** — si filtrada, acceso total a datos
5. **SMTP credentials** — si filtradas, posible envío masivo de spam desde nuestro dominio
6. **Credenciales admin**

### Actores de amenaza
- **Bots automatizados**: spam, scraping, brute-force
- **Atacante remoto no autenticado**: exploits web, SSRF, SQLi (N/A con Mongo)
- **Atacante autenticado (usuario común)**: privilege escalation, IDOR
- **Insider** (admin malicioso): exfiltración de datos de otros usuarios

---

## Controles implementados

### Autenticación
- Hashing **bcrypt** rounds=12 (default) para passwords — OK
- JWT firmado HS256 con secret de >=32 bytes — OK
- Tokens con `exp` y `iat` — OK
- Validación de longitud mínima password (6 chars) — **BAJO**, debería ser >=10

### Autorización
- Dependency `require_admin` valida `is_admin: true` en cada endpoint admin — OK
- Frontend también redirige si no admin — defensa en profundidad OK
- **GAP**: No hay verificación de propietario en `GET /api/subscriptions` (solo retorna las del user, OK), pero verificar al borrar/modificar futuros recursos

### Validación de inputs
- Pydantic en todos los endpoints — OK
- `EmailStr` valida formato — OK
- Límites de longitud strings (Field min_length/max_length) — OK
- Números con `ge`/`le` (count 1-100) — OK

### Protección contra inyección
- **MongoDB**: Motor escapa queries automáticamente; no se construyen queries con strings concatenados — OK
- **NoSQL injection**: protegido porque Pydantic valida tipos antes de pasar a Motor
- **SQL**: N/A (no usamos SQL)
- **XSS**: React escapa por default; `dangerouslySetInnerHTML` solo en FAQJsonLd con JSON.stringify — seguro
- **Command injection**: N/A (no se ejecutan comandos del shell con input)

### Anti-spam (contact form)
- Honeypot — OK
- Time-trap >= 2s — OK
- Captcha matemático JWT — OK
- Rate limit 5/hora por IP — OK (con caveat: in-memory)

### Transporte
- HTTPS forzado en producción vía nginx redirect 301 — OK
- TLSv1.2 + TLSv1.3 — OK
- HSTS header — OK
- SSL termination en nginx; backend habla HTTP solo en red Docker interna — OK

### Headers de seguridad (nginx)
- `X-Frame-Options: SAMEORIGIN` — OK
- `X-Content-Type-Options: nosniff` — OK
- `X-XSS-Protection: 1; mode=block` — OK
- `Referrer-Policy: strict-origin-when-cross-origin` — OK
- **GAP**: No hay `Content-Security-Policy` definida — debería añadirse
- **GAP**: No hay `Permissions-Policy` — menor

### Aislamiento de servicios
- Docker network `mlvpn-net` separa servicios — OK
- MongoDB y backend NO expuestos al host — OK
- Solo nginx expone 80/443 — OK

---

## Gaps críticos (⛔ BLOCKER en producción)

### 1. Admin password por defecto
**Severidad**: 🔴 CRÍTICO si no se cambia  
**Ubicación**: `backend/server.py` `seed_admin()`  
**Riesgo**: `admin@microlinkvpn.com / admin123` es público en este documento y en `DEPLOY.md`. Bot que escanee el endpoint /admin podría intentar login.  
**Mitigación**: Procedimiento en DEPLOY.md para borrar admin default tras crear el real:
```bash
docker exec -it mlvpn-mongo mongosh microlinkvpn --eval 'db.users.deleteOne({email: "admin@microlinkvpn.com"})'
```
**Recomendación adicional**: 
- Añadir flag `ENV=production` que skipea `seed_admin()`
- O requerir variable `INITIAL_ADMIN_EMAIL` + `INITIAL_ADMIN_PASSWORD` para crear admin

### 2. MongoDB sin auth
**Severidad**: 🔴 CRÍTICO  
**Ubicación**: `deploy/docker-compose.yml`  
**Riesgo**: Si un atacante logra entrar a la red Docker (via container escape), accede a Mongo sin auth.  
**Mitigación**: Añadir `MONGO_INITDB_ROOT_USERNAME`/`PASSWORD` y actualizar `MONGO_URL` con credenciales.

### 3. Password SMTP en plain text
**Severidad**: 🟡 MEDIO  
**Ubicación**: `db.settings._id="smtp"`  
**Riesgo**: Admin del servidor o backup robado expone credenciales SMTP → spam desde nuestro dominio.  
**Mitigación**: Cifrar con `cryptography.fernet` (key en env) antes de persistir:
```python
from cryptography.fernet import Fernet
fernet = Fernet(os.environ['ENCRYPTION_KEY'])
encrypted_pass = fernet.encrypt(plain_pass.encode())
```

### 4. JWT_SECRET débil
**Severidad**: 🔴 CRÍTICO si default  
**Ubicación**: `backend/.env`  
**Riesgo**: Si `JWT_SECRET` es predecible o default, atacante forja JWTs admin.  
**Mitigación**: `openssl rand -hex 32` y rotar periódicamente.

### 5. CORS permisivo
**Severidad**: 🟡 MEDIO  
**Ubicación**: `server.py` `add_middleware(CORSMiddleware)`  
**Riesgo actual**: `allow_origins=["*"]` con `allow_credentials=true`. Spec dice que esto se ignora por browsers (no se mandan credentials), pero un atacante podría explotarlo si JWT estuviera en cookie.  
**Mitigación**: `allow_origins=["https://microlinkvpn.com", "https://www.microlinkvpn.com"]` en producción.

---

## Gaps menores

| Issue | Severidad | Mitigación |
|---|---|---|
| Sin renovación de JWT (30d fijo) | BAJA | Implementar refresh token (separado, vida corta access token) |
| Sin lockout por intentos de login fallidos | BAJA | Contador en `users.failed_attempts` + bloqueo temporal |
| Sin 2FA para admin | BAJA | Opcional: TOTP con `pyotp` |
| Sin auditing detallado de eventos sensibles | BAJA | Loguear logins, cambios de password, cambios de admin |
| Rate limit en memoria (no distribuido) | BAJA | Redis + `slowapi` |
| Sin CSP header | MEDIA | Añadir en nginx: `default-src 'self'; ...` |
| .env files podrían filtrarse en backups | MEDIA | Excluir de backup, usar secrets manager |
| Logs no rotan automáticamente en contenedores | BAJA | `logrotate` o Docker `log-driver: json-file` con `max-size` |
| Sin escaneo de dependencias | MEDIA | Configurar `pip-audit` + `yarn audit` en CI |
| Sin penetration testing | MEDIA | Programar pentest periódico |
| Captcha matemático es trivial para bot sofisticado | BAJA | Migrar a hCaptcha/reCAPTCHA si abuso |

---

## Recomendaciones por capa

### Capa de red (infrastructure)
- [ ] Firewall (UFW) restringe a 22, 80, 443
- [ ] fail2ban para SSH
- [ ] Cloudflare en frente (DDoS protection + WAF + bot management)
- [ ] DNSSEC habilitado
- [ ] SPF/DKIM/DMARC para emails salientes

### Capa de aplicación
- [ ] CSP headers estrictos
- [ ] Subresource Integrity (SRI) en scripts externos (Google Fonts)
- [ ] Eliminar admin default tras setup
- [ ] Implementar refresh tokens
- [ ] 2FA para admin
- [ ] Audit log persistente
- [ ] Sanitización adicional de inputs largos (DoS via huge messages)

### Capa de datos
- [ ] Auth en MongoDB
- [ ] Cifrado at-rest de credenciales sensibles
- [ ] Backups cifrados
- [ ] Backup off-site (no en el mismo VPS)
- [ ] Índices unique en `users.email`, `pins.code`

### Capa de monitoreo
- [ ] Alertas en 5xx errors
- [ ] Alertas en intentos de login fallidos masivos
- [ ] Alertas en cambios en `db.users` con `is_admin: true`
- [ ] Logging centralizado (Loki + Grafana o ELK)
- [ ] Uptime monitoring externo (UptimeRobot, Better Uptime)

---

## Compliance

### GDPR / LGPD (si tienes usuarios EU/Brasil)
- [ ] Política de privacidad en `/privacidad`
- [ ] Términos en `/terminos`
- [ ] Cookie banner si se añade analytics
- [ ] Derecho al olvido: endpoint `DELETE /api/auth/me`
- [ ] Exportación de datos: endpoint `GET /api/auth/me/export`
- [ ] Aviso de tratamiento al registrarse

### Data retention
- [ ] Sesiones VPN: retener 30 días (ya implícito porque se borran)
- [ ] Mensajes de contacto: revisar política
- [ ] Logs de activity: rotar después de 90 días

---

## Procedimiento de respuesta a incidentes

### Si se sospecha breach:
1. Rotar `JWT_SECRET` (invalida todos los tokens)
2. Forzar logout a todos los usuarios (cambiar JWT_SECRET es suficiente)
3. Rotar admin password
4. Rotar SMTP password (Gmail → nueva app password)
5. Backups: aislar y analizar
6. Logs: revisar accesos sospechosos
7. Notificar a usuarios si datos personales comprometidos

### Contactos de emergencia
- DPO (Data Protection Officer): TBD
- Hosting: TBD (proveedor del VPS)
- DNS: TBD (Cloudflare/registrar)
