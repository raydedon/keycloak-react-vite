# syntax=docker/dockerfile:1

# --- deps ---
# Cached separately from the build stage so source-only changes don't
# trigger a full `npm ci` re-run.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- build ---
FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Do not pass VITE_* here. Vite would inline them into the JS bundle, which
# forces a rebuild per environment. Kubernetes injects KEYCLOAK_* at
# container start; docker-entrypoint.d writes them into /config.js.
RUN npm run build

# --- runtime ---
# nginx-unprivileged: listens on 8080 and runs as a non-root user by
# default, which satisfies EKS/Pod Security Standards "restricted"
# profiles (no root, no privileged ports) without extra securityContext
# tweaks in the Deployment.
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html
COPY docker/config.js.template /etc/nginx/config.js.template
COPY --chmod=755 docker/40-runtime-config.sh /docker-entrypoint.d/40-runtime-config.sh

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
