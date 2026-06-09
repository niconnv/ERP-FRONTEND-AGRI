import { defineStore } from 'pinia'
import type { ApiSuccessEnvelope } from '~/types/api'
import type { AuthSession, AuthUser, BackendAuthResponse, BackendAuthUser, PermissionAction, PermissionCode } from '~/types/auth'
import type { TokenStorageMode } from '~/utils/tokenStorage'

interface SetSessionPayload {
  accessToken: string
  refreshToken: string
  user: AuthUser
  permissions?: PermissionCode[]
  session?: AuthSession
  storageMode?: TokenStorageMode
}

interface LoginPayload {
  username: string
  password: string
  tenantId: number
}

type BackendAuthEnvelope = ApiSuccessEnvelope<BackendAuthResponse>

const DEFAULT_TENANT_ID = 1
const AUTH_LOGIN_PATH = '/core/auth/login'
const AUTH_REFRESH_PATH = '/core/auth/refresh'
const AUTH_LOGOUT_PATH = '/core/auth/logout'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const tenantId = ref<number>(DEFAULT_TENANT_ID)
  const user = ref<AuthUser | null>(null)
  const session = ref<AuthSession | null>(null)
  const permissions = ref<PermissionCode[]>([])
  const orgAccess = ref<string[]>([])
  const storageMode = ref<TokenStorageMode>('localStorageBearer')
  const refreshInFlight = shallowRef<Promise<void> | null>(null)
  const hydrateInFlight = shallowRef<Promise<boolean> | null>(null)
  const loginPending = ref(false)
  const loginError = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(accessToken.value || session.value?.authenticated))

  function hydrateFromStorage() {
    const snapshot = tokenStorage.load()
    accessToken.value = snapshot.accessToken
    refreshToken.value = snapshot.refreshToken
    storageMode.value = snapshot.mode
  }

  async function hydrateCurrentUser(): Promise<boolean> {
    hydrateFromStorage()
    if (user.value && permissions.value.length) return true
    if (!refreshToken.value) return Boolean(accessToken.value)

    if (hydrateInFlight.value) return await hydrateInFlight.value

    hydrateInFlight.value = refreshOnce()
      .then((ok) => {
        if (ok && session.value) {
          session.value = { ...session.value, hydrated_at: new Date().toISOString() }
        }
        return ok
      })
      .finally(() => {
        hydrateInFlight.value = null
      })

    return await hydrateInFlight.value
  }

  function can(permission?: PermissionCode, action?: PermissionAction): boolean {
    if (!permission) return true
    if (!permissions.value.length) return false

    const exact = action ? `${permission}.${action}` : permission
    return permissions.value.includes('*') || permissions.value.includes(exact) || permissions.value.includes(permission)
  }

  function setSession(payload: SetSessionPayload) {
    accessToken.value = payload.accessToken
    refreshToken.value = payload.refreshToken
    user.value = payload.user
    session.value = payload.session ?? { authenticated: true }
    permissions.value = normalizePermissions(payload.permissions, payload.user)
    orgAccess.value = payload.user.org_access
    storageMode.value = payload.storageMode ?? 'localStorageBearer'
    loginError.value = null

    tokenStorage.save({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      mode: storageMode.value,
    })
  }

  async function login(payload: LoginPayload): Promise<void> {
    const config = useRuntimeConfig()
    loginPending.value = true
    loginError.value = null
    tenantId.value = payload.tenantId ?? tenantId.value ?? DEFAULT_TENANT_ID

    try {
      const response = await $fetch<BackendAuthEnvelope>(AUTH_LOGIN_PATH, {
        baseURL: config.public.apiBase,
        method: 'POST',
        body: {
          Username: payload.username,
          Password: payload.password,
          TenantID: tenantId.value,
        },
        headers: { Accept: 'application/json' },
      })

      setSession(mapBackendAuthResponse(response.data, tenantId.value))
    } catch (error) {
      const message = extractAuthErrorMessage(error)
      loginError.value = message
      throw new Error(message)
    } finally {
      loginPending.value = false
    }
  }

  async function refreshOnce(fetchNewTokens?: () => Promise<SetSessionPayload>): Promise<boolean> {
    if (!refreshToken.value) return false
    if (refreshInFlight.value) {
      await refreshInFlight.value
      return Boolean(accessToken.value)
    }

    const requestTokens = fetchNewTokens ?? refreshFromBackend
    refreshInFlight.value = requestTokens()
      .then((payload) => {
        setSession(payload)
      })
      .catch(() => {
        clearSession()
        throw new Error('SESSION_EXPIRED')
      })
      .finally(() => {
        refreshInFlight.value = null
      })

    try {
      await refreshInFlight.value
      return Boolean(accessToken.value)
    } catch {
      return false
    }
  }

  async function refreshFromBackend(): Promise<SetSessionPayload> {
    const config = useRuntimeConfig()
    const response = await $fetch<BackendAuthEnvelope>(AUTH_REFRESH_PATH, {
      baseURL: config.public.apiBase,
      method: 'POST',
      body: { RefreshToken: refreshToken.value },
      headers: { Accept: 'application/json' },
    })

    return mapBackendAuthResponse(response.data, tenantId.value)
  }

  async function logout(): Promise<void> {
    const config = useRuntimeConfig()
    const token = accessToken.value

    try {
      if (!token) return

      await $fetch(AUTH_LOGOUT_PATH, {
        baseURL: config.public.apiBase,
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })
    } catch {
      // Local logout must still succeed when backend revoke fails.
    } finally {
      clearSession()
    }
  }

  function clearSession() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    session.value = null
    permissions.value = []
    orgAccess.value = []
    refreshInFlight.value = null
    hydrateInFlight.value = null
    loginError.value = null
    tokenStorage.clear()
  }

  return {
    accessToken,
    refreshToken,
    tenantId,
    user,
    session,
    permissions,
    orgAccess,
    storageMode,
    loginPending,
    loginError,
    isAuthenticated,
    can,
    hydrateFromStorage,
    hydrateCurrentUser,
    setSession,
    login,
    refreshOnce,
    logout,
    clearSession,
  }
})

function mapBackendAuthResponse(data: BackendAuthResponse, currentTenantId: number): SetSessionPayload {
  const user = mapBackendAuthUser(data.User, data.TenantID ?? currentTenantId)
  return {
    accessToken: data.AccessToken,
    refreshToken: data.RefreshToken,
    user,
    permissions: data.Permissions ?? undefined,
    session: {
      authenticated: true,
      expires_at: data.ExpiresIn ? new Date(Date.now() + data.ExpiresIn * 1000).toISOString() : undefined,
      hydrated_at: new Date().toISOString(),
    },
  }
}

function mapBackendAuthUser(user: BackendAuthUser, tenantId?: number): AuthUser {
  return {
    uid: String(user.ID ?? ''),
    username: user.Username,
    name: user.FullName || user.Username || 'Operator',
    email: user.Email ?? '',
    roleids: user.Roles ?? [],
    tenantId,
    org_access: [],
  }
}

function normalizePermissions(explicit: PermissionCode[] | undefined, user: AuthUser): PermissionCode[] {
  if (explicit?.length) return explicit
  return user.roleids.flatMap((role) => [role, `role:${role}`])
}

function extractAuthErrorMessage(error: unknown): string {
  const fetchError = error as { data?: { error?: { message?: string } }; message?: string }
  return fetchError.data?.error?.message ?? fetchError.message ?? 'Login gagal. Periksa username/password, tenant, atau koneksi API.'
}
