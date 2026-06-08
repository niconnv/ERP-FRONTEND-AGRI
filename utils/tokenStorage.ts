export type TokenStorageMode = 'localStorageBearer' | 'cookie'

export interface TokenStorageSnapshot {
  accessToken: string | null
  refreshToken: string | null
  mode: TokenStorageMode
}

export interface TokenStorageSavePayload {
  accessToken: string | null
  refreshToken: string | null
  mode: TokenStorageMode
}

const ACCESS_TOKEN_KEY = 'erp_agri.access_token'
const REFRESH_TOKEN_KEY = 'erp_agri.refresh_token'
const TOKEN_MODE_KEY = 'erp_agri.token_mode'

function isClient(): boolean {
  return typeof window !== 'undefined'
}

function normalizeMode(mode: string | null): TokenStorageMode {
  return mode === 'cookie' ? 'cookie' : 'localStorageBearer'
}

export function load(): TokenStorageSnapshot {
  if (!isClient()) {
    return { accessToken: null, refreshToken: null, mode: 'localStorageBearer' }
  }

  return {
    accessToken: window.localStorage.getItem(ACCESS_TOKEN_KEY),
    refreshToken: window.localStorage.getItem(REFRESH_TOKEN_KEY),
    mode: normalizeMode(window.localStorage.getItem(TOKEN_MODE_KEY)),
  }
}

export function save(payload: TokenStorageSavePayload): void {
  if (!isClient()) return

  window.localStorage.setItem(TOKEN_MODE_KEY, payload.mode)

  if (payload.accessToken) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken)
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  }

  if (payload.refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken)
  } else {
    window.localStorage.removeItem(REFRESH_TOKEN_KEY)
  }
}

export function clear(): void {
  if (!isClient()) return
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_TOKEN_KEY)
  window.localStorage.removeItem(TOKEN_MODE_KEY)
}

export const tokenStorage = { load, save, clear }
