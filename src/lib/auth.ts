import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'auth_user'

export interface AuthState {
  isAuthenticated: boolean
  user: string | null
}

function readStoredUser(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

let state: AuthState = {
  isAuthenticated: readStoredUser() !== null,
  user: readStoredUser(),
}

const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export const auth = {
  get state() {
    return state
  },
  login(user: string) {
    localStorage.setItem(STORAGE_KEY, user)
    state = { isAuthenticated: true, user }
    emit()
  },
  logout() {
    localStorage.removeItem(STORAGE_KEY)
    state = { isAuthenticated: false, user: null }
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useAuth() {
  return useSyncExternalStore(auth.subscribe, () => auth.state)
}
