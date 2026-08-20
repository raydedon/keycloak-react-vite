#!/bin/sh
# Runs from nginx's /docker-entrypoint.d before nginx starts.
# Kubernetes env vars on the pod become window.__RUNTIME_CONFIG__ in the browser.
set -eu

: "${KEYCLOAK_URL:?KEYCLOAK_URL must be set at container start}"
: "${KEYCLOAK_CLIENT_ID:?KEYCLOAK_CLIENT_ID must be set at container start}"

export KEYCLOAK_URL KEYCLOAK_CLIENT_ID
envsubst '${KEYCLOAK_URL} ${KEYCLOAK_CLIENT_ID}' \
  < /etc/nginx/config.js.template \
  > /usr/share/nginx/html/config.js
