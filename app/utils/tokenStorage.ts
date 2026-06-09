export type TokenStorageMode = 'localStorageBearer' | 'cookie'

export interface TokenStorageSnapshot {
  accessToken: string | null
  refreshToken: string | null
  mode: TokenStorageMode
}

export interface TokenStorageSavePayload {
  accessToken?: string | null
  refreshToken?: string | null
  mode?: TokenStorageMode | string | null
}

const ACCESS_TOKEN_KEY = 'erp_agri.access_token'
const REFRESH_TOKEN_KEY = 'erp_agri.refresh_token'
const TOKEN_MODE_KEY = 'erp_agri.token_mode'
const DEFAULT_TOKEN_MODE: TokenStorageMode = 'localStorageBearer'

function isClient(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function normalizeToken(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function normalizeMode(mode: unknown): TokenStorageMode {
  return mode === 'cookie' ? 'cookie' : DEFAULT_TOKEN_MODE
}

function readItem(key: string): string | null {
  if (!isClient()) return null

  try {
    return normalizeToken(window.localStorage.getItem(key))
  } catch {
    return null
  }
}

function writeItem(key: string, value: unknown): void {
  if (!isClient()) return

  const normalized = normalizeToken(value)

  try {
    if (normalized) {
      window.localStorage.setItem(key, normalized)
      return
    }

    window.localStorage.removeItem(key)
  } catch {
    // Storage can be unavailable/quota-blocked in hardened browsers; keep auth state in memory.
  }
}

function removeItem(key: string): void {
  if (!isClient()) return

  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignore unavailable storage during logout/clear.
  }
}

export function load(): TokenStorageSnapshot {
  return {
    accessToken: readItem(ACCESS_TOKEN_KEY),
    refreshToken: readItem(REFRESH_TOKEN_KEY),
    mode: normalizeMode(readItem(TOKEN_MODE_KEY)),
  }
}

export function save(payload: TokenStorageSavePayload): void {
  writeItem(TOKEN_MODE_KEY, normalizeMode(payload.mode))
  writeItem(ACCESS_TOKEN_KEY, payload.accessToken)
  writeItem(REFRESH_TOKEN_KEY, payload.refreshToken)
}

export function clear(): void {
  removeItem(ACCESS_TOKEN_KEY)
  removeItem(REFRESH_TOKEN_KEY)
  removeItem(TOKEN_MODE_KEY)
}

export function hydrate(snapshot?: Partial<TokenStorageSnapshot> | null): TokenStorageSnapshot {
  if (!snapshot) return load()

  return {
    accessToken: normalizeToken(snapshot.accessToken),
    refreshToken: normalizeToken(snapshot.refreshToken),
    mode: normalizeMode(snapshot.mode),
  }
}

export const tokenStorage = { load, save, clear, hydrate }
