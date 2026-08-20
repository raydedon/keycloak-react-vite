import Keycloak from 'keycloak-js'
import { getRuntimeConfig } from './runtime-config'

export function createKeycloakClient(realm: string) {
  const { keycloakUrl, keycloakClientId } = getRuntimeConfig()
  return new Keycloak({
    url: keycloakUrl,
    realm,
    clientId: keycloakClientId,
  })
}
