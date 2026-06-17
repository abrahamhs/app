# MicrolinkVPN — Sitio Modernizado

> VPN con IP real de Venezuela para venezolanos en el extranjero. Reconstrucción completa de microlinkvpn.com con stack moderno, panel cliente con sistema PIN, panel admin con telemetría y formulario de contacto seguro.

## Quick Start

```bash
# Backend (puerto 8001)
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001

# Frontend (puerto 3000)
cd frontend
yarn install
yarn start
```

Variables de entorno requeridas (`backend/.env`):
```bash
MONGO_URL=mongodb://localhost:27017
DB_NAME=microlinkvpn
JWT_SECRET=<openssl rand -hex 32>
```

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/AUDIT.md`](docs/AUDIT.md) | **Auditoría técnica completa** — arquitectura, APIs, modelos, seguridad |
| [`docs/API.md`](docs/API.md) | Referencia completa de endpoints |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Diagrama de arquitectura y decisiones técnicas |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Consideraciones de seguridad y gaps |
| [`deploy/DEPLOY.md`](deploy/DEPLOY.md) | Guía paso a paso para deployment en VPS |
| [`contracts.md`](contracts.md) | Contratos frontend-backend |

## Stack

- **Backend**: FastAPI 0.110 + Motor (MongoDB async) + PyJWT + bcrypt + psutil
- **Frontend**: React 19 + React Router 7 + Tailwind 3 + shadcn/ui + lucide-react
- **DB**: MongoDB 7
- **Deploy**: Docker Compose + Nginx + Let's Encrypt

## URLs principales

- `/` — Landing público
- `/contacto` — Formulario de contacto con anti-spam
- `/cliente/dashboard` — Panel cliente (PIN MCR-XXXXXX)
- `/dashboard` — Panel usuario registrado (JWT auth)
- `/admin/admin-core` — Panel administrador (admin role required)

## Credenciales por defecto (DEMO)

```
Admin: admin@microlinkvpn.com / admin123  ⚠️ CAMBIAR EN PRODUCCIÓN
```

## Licencia

Propietario — MicrolinkVPN © 2018-2026
