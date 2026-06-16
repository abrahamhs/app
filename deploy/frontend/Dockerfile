# Multi-stage build para frontend React

# Stage 1: build
FROM node:20-alpine AS builder

WORKDIR /app

# Inyectamos backend URL en build time
ARG REACT_APP_BACKEND_URL
ENV REACT_APP_BACKEND_URL=$REACT_APP_BACKEND_URL

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .
RUN yarn build

# Stage 2: serve con nginx
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html

# Config básica para SPA (fallback a index.html)
RUN echo 'server { \
    listen 80; \
    root /usr/share/nginx/html; \
    index index.html; \
    \
    # Cache estático \
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|woff2?|ttf)$ { \
        expires 1y; \
        add_header Cache-Control "public, immutable"; \
    } \
    \
    # SEO files \
    location = /robots.txt { try_files $uri =404; } \
    location = /sitemap.xml { try_files $uri =404; } \
    location = /llms.txt { try_files $uri =404; add_header Content-Type text/plain; } \
    \
    # SPA fallback \
    location / { try_files $uri $uri/ /index.html; } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
