export interface RuntimeConfig {
  keycloakUrl: string
  keycloakClientId: string
}

declare global {
  interface Window {
    __RUNTIME_CONFIG__?: {
      KEYCLOAK_URL?: string
      KEYCLOAK_CLIENT_ID?: string
    }
  }
}

/**
 * Kubernetes/Docker injects `/config.js` at container start (see
 * `docker-entrypoint.d/40-runtime-config.sh`). Vite dev has no such file
 * content, so fall back to `import.meta.env.VITE_*` from `.env`.
 */
export function getRuntimeConfig(): RuntimeConfig {
  const runtime = window.__RUNTIME_CONFIG__
  const keycloakUrl = runtime?.KEYCLOAK_URL || import.meta.env.VITE_KEYCLOAK_URL
  const keycloakClientId =
    runtime?.KEYCLOAK_CLIENT_ID || import.meta.env.VITE_KEYCLOAK_CLIENT_ID

  if (!keycloakUrl || !keycloakClientId) {
    throw new Error(
      'Missing Keycloak config. Set VITE_KEYCLOAK_URL / VITE_KEYCLOAK_CLIENT_ID for local Vite, or KEYCLOAK_URL / KEYCLOAK_CLIENT_ID on the container.',
    )
  }

  return { keycloakUrl, keycloakClientId }
}
