const BARE_LOCALHOST_OR_IP = /^(localhost|(\d{1,3}\.){3}\d{1,3})$/i

/**
 * Extracts the Keycloak realm from the first label of the hostname, e.g.
 * "demo.localhost" -> "demo". Returns null when there is no subdomain
 * (bare "localhost", an IP address, or a single-label host).
 */
export function getRealmFromHostname(hostname: string): string | null {
  if (BARE_LOCALHOST_OR_IP.test(hostname)) return null

  const [subdomain, ...rest] = hostname.split('.')
  if (rest.length === 0 || !subdomain) return null

  return subdomain
}

/** Checks whether `realm` exists on the Keycloak server by hitting its OIDC discovery document. */
export async function realmExists(keycloakUrl: string, realm: string): Promise<boolean> {
  try {
    const response = await fetch(
      `${keycloakUrl}/realms/${encodeURIComponent(realm)}/.well-known/openid-configuration`,
    )
    return response.ok
  } catch {
    return false
  }
}
