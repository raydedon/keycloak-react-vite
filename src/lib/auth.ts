import { useSyncExternalStore } from 'react'
import type Keycloak from 'keycloak-js'
import { createKeycloakClient } from './keycloak'
import { getRealmFromHostname, realmExists } from './realm'
import { getRuntimeConfig } from './runtime-config'

export interface AuthState {
  isAuthenticated: boolean
  user: string | null
}

export type AuthInitResult =
  | { ok: true }
  | { ok: false; message: string }

let state: AuthState = { isAuthenticated: false, user: null }
let keycloak: Keycloak | null = null
let initPromise: Promise<AuthInitResult> | null = null

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

function syncState() {
  state = {
    isAuthenticated: Boolean(keycloak?.authenticated),
    user: (keycloak?.tokenParsed?.preferred_username as string | undefined) ?? null,
  }
  emit()
}

export const auth = {
  get state() {
    return state
  },
  /**
   * Resolves the realm from the URL subdomain, validates it against the
   * Keycloak server, and (if valid) checks for an existing SSO session.
   * Call once before rendering the app.
   */
  init(): Promise<AuthInitResult> {
    if (!initPromise) {
      initPromise = (async () => {
        const realm = getRealmFromHostname(window.location.hostname)
        if (!realm) {
          return {
            ok: false,
            message: `No realm subdomain in "${window.location.host}". Access the app via a URL like http://demo.localhost:${window.location.port}.`,
          }
        }

        const { keycloakUrl } = getRuntimeConfig()
        if (!(await realmExists(keycloakUrl, realm))) {
          return {
            ok: false,
            message: `Realm "${realm}" was not found on the Keycloak server at ${keycloakUrl}.`,
          }
        }

        keycloak = createKeycloakClient(realm)
        keycloak.onAuthSuccess = syncState
        keycloak.onAuthRefreshSuccess = syncState
        keycloak.onAuthLogout = syncState
        keycloak.onAuthError = syncState
        keycloak.onTokenExpired = () => {
          keycloak?.updateToken(30).catch(() => keycloak?.clearToken())
        }

        await keycloak.init({
          onLoad: 'check-sso',
          pkceMethod: 'S256',
          silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        })
        syncState()

        return { ok: true }
      })()
    }
    return initPromise
  },
  login() {
    // Only reachable once init() has resolved ok, which is when keycloak is set.
    return keycloak!.login({ redirectUri: `${window.location.origin}/` })
  },
  logout() {
    return keycloak!.logout({ redirectUri: `${window.location.origin}/about` })
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useAuth() {
  return useSyncExternalStore(auth.subscribe, () => auth.state)
}
