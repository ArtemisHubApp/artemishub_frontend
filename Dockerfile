FROM node:26-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY index.html pwa.ts tsconfig.json tsconfig.app.json tsconfig.node.json tsconfig.e2e.json vite.config.ts ./
COPY public ./public
COPY src ./src
# O `tsc -b` do build também confere o `e2e/` (referenciado em tsconfig.json).
COPY e2e ./e2e
RUN npm run build

FROM caddy:2-alpine

COPY --from=builder /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile

ENV PORT=80 \
    BACKEND_URL=http://backend:8000

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD sh -c 'wget -qO- "http://127.0.0.1:${PORT:-80}/healthz" || exit 1'
