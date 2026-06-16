# Deploy MicrolinkVPN en tu VPS (compatible con Plex)

Guía paso a paso para desplegar MicrolinkVPN en un VPS Ubuntu/Debian que ya tiene Plex corriendo, **sin conflictos de puertos**.

## 📋 Resumen

- **Plex** ya usa: `32400` (web), `32469`, `1900` → **no se tocan**
- **MicrolinkVPN** usará: `80` (HTTP) + `443` (HTTPS) — los puertos web estándar
- **MongoDB y backend** corren en red Docker interna (no expuestos al host)

## ⚙️ Pre-requisitos en tu VPS

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker + Docker Compose
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker

# Verificar
docker --version
docker compose version
```

## 🌐 Dominio + DNS

1. Compra un dominio (o usa uno existente, ej. `microlinkvpn.com`)
2. Apunta el registro DNS tipo **A** a la IP pública de tu VPS:
   - `microlinkvpn.com` → IP_DE_TU_VPS
   - `www.microlinkvpn.com` → IP_DE_TU_VPS

## 🚀 Paso 1 — Clonar el proyecto

```bash
cd ~
git clone https://github.com/TU_USUARIO/microlinkvpn.git
cd microlinkvpn
```

O sube el código vía `scp`/`rsync` desde tu máquina.

## 🔧 Paso 2 — Configurar variables

```bash
cd deploy
cp .env.example .env
nano .env
```

Edita:
- `PUBLIC_URL=https://microlinkvpn.com` (tu dominio real)
- `JWT_SECRET=` (genera con `openssl rand -hex 32`)

Copia el código del proyecto a las carpetas del deploy:

```bash
# Desde la raíz del repo
cp -r frontend deploy/frontend-src
cp -r backend deploy/backend-src

# Mover archivos al sitio correcto
cp -r frontend/* deploy/frontend/
cp -r backend/* deploy/backend/
```

## 🔒 Paso 3 — SSL con Let's Encrypt (gratis)

Primera vez (modo HTTP solo, sin SSL aún):

```bash
# Edita temporalmente nginx/conf.d/microlinkvpn.conf:
# - Comenta el bloque "server { listen 443 ... }"
# - En el bloque port 80, comenta el `return 301 https...` y deja `location /` proxy al frontend

docker compose up -d nginx frontend backend mongo

# Obtener certificado SSL
docker compose run --rm certbot certonly \
  --webroot --webroot-path=/var/www/certbot \
  -d microlinkvpn.com -d www.microlinkvpn.com \
  --email TU_EMAIL@example.com --agree-tos --no-eff-email

# Restaurar nginx/conf.d/microlinkvpn.conf original (con HTTPS)
docker compose restart nginx
```

El `certbot` renueva automáticamente cada 12h.

## ✅ Paso 4 — Arranque completo

```bash
cd ~/microlinkvpn/deploy
docker compose up -d --build

# Ver logs en vivo
docker compose logs -f

# Verificar que todo está corriendo
docker compose ps
```

Deberías ver: `mlvpn-mongo`, `mlvpn-backend`, `mlvpn-frontend`, `mlvpn-nginx` todos en estado **running**.

## 🧪 Paso 5 — Verificar

- Visita `https://microlinkvpn.com` → landing page
- `https://microlinkvpn.com/api/` → `{"service":"MicrolinkVPN API","status":"ok"}`
- `https://microlinkvpn.com/cliente/dashboard` → panel cliente con input PIN
- `https://microlinkvpn.com/admin/admin-core` → admin (login: `admin@microlinkvpn.com` / `admin123` — **CÁMBIALO INMEDIATAMENTE**)

### ⚠️ Cambiar contraseña admin (¡crítico!)

```bash
# Entrar al contenedor MongoDB
docker exec -it mlvpn-mongo mongosh microlinkvpn

# En el shell de mongo, elimina el admin por defecto:
db.users.deleteOne({email: 'admin@microlinkvpn.com'})
exit
```

Luego registra un nuevo usuario desde la web, y márcalo admin:

```bash
docker exec -it mlvpn-mongo mongosh microlinkvpn --eval 'db.users.updateOne({email:"TU_EMAIL"}, {$set: {is_admin: true}})'
```

## 🔥 Firewall (UFW)

```bash
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # MicrolinkVPN HTTP
sudo ufw allow 443/tcp    # MicrolinkVPN HTTPS
sudo ufw allow 32400/tcp  # Plex (si lo accedes externamente)
sudo ufw enable
sudo ufw status
```

## 💾 Backups de MongoDB

```bash
# Backup manual
docker exec mlvpn-mongo mongodump --db=microlinkvpn --out=/data/backup
docker cp mlvpn-mongo:/data/backup ~/backups/mlvpn-$(date +%F)

# Backup automático (cron diario a las 3am)
echo "0 3 * * * docker exec mlvpn-mongo mongodump --db=microlinkvpn --archive=/data/backup-\$(date +\%F).gz --gzip" | crontab -
```

## 🔄 Actualizar la app

```bash
cd ~/microlinkvpn
git pull
cd deploy
docker compose up -d --build
```

## 🛠️ Comandos útiles

```bash
# Logs de un servicio
docker compose logs -f backend
docker compose logs -f nginx

# Reiniciar un servicio
docker compose restart backend

# Entrar a un contenedor
docker exec -it mlvpn-backend bash

# Detener todo
docker compose down

# Detener Y borrar volúmenes (¡pierdes la DB!)
docker compose down -v
```

## 🆘 Troubleshooting

**Puerto 80 ocupado**: Si otro servicio usa el 80, cambia en `docker-compose.yml` el mapeo de nginx a `8080:80` y `8443:443`, luego usa Cloudflare/otro proxy padre.

**Plex deja de funcionar**: Verifica que sigue en 32400 y no toques `--network host` de Plex. MicrolinkVPN está en su propia red Docker, no debería afectar.

**SSL no funciona**: Verifica que el DNS apunta correctamente con `dig microlinkvpn.com` y que los puertos 80/443 están abiertos en tu proveedor cloud (firewall externo).

**Backend no conecta a Mongo**: Revisa que `MONGO_URL=mongodb://mongo:27017` (sin localhost). El nombre `mongo` es el del servicio en docker-compose.

## 📊 Recursos recomendados

- **Mínimo**: 1 vCPU, 1 GB RAM, 25 GB disco
- **Recomendado**: 2 vCPU, 2 GB RAM, 40 GB SSD
- Si Plex transcodea, el VPS necesita más RAM/CPU — MicrolinkVPN usa ~200 MB total.
