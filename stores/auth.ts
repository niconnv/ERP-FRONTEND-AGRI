import { defineStore } from 'pinia'
import type { AuthSession, AuthUser, PermissionAction, PermissionCode } from '~/types/auth'
import type { TokenStorageMode } from '~/utils/tokenStorage'

interface SetSessionPayload {
  access_token: string
  refresh_token: string
  user: AuthUser
  permissions: PermissionCode[]
  session?: AuthSession
  storageMode?: TokenStorageMode
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)
  const session = ref<AuthSession | null>(null)
  const permissions = ref<PermissionCode[]>([])
  const orgAccess = ref<string[]>([])
  const storageMode = ref<TokenStorageMode>('localStorageBearer')
  const refreshInFlight = shallowRef<Promise<void> | null>(null)

  const isAuthenticated = computed(() => Boolean(accessToken.value || session.value?.authenticated))

  function hydrateFromStorage() {
    const snapshot = tokenStorage.load()
    accessToken.value = snapshot.accessToken
    refreshToken.value = snapshot.refreshToken
    storageMode.value = snapshot.mode
  }

  function can(permission?: PermissionCode, action?: PermissionAction): boolean {
    if (!permission) return true
    const exact = action ? `${permission}.${action}` : permission
    return permissions.value.includes(exact) || permissions.value.includes(permission)
  }

  function setSession(payload: SetSessionPayload) {
    accessToken.value = payload.access_token
    refreshToken.value = payload.refresh_token
    user.value = payload.user
    session.value = payload.session ?? { authenticated: true }
    permissions.value = payload.permissions
    orgAccess.value = payload.user.org_access
    storageMode.value = payload.storageMode ?? 'localStorageBearer'

    tokenStorage.save({
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token,
      mode: storageMode.value,
    })
  }

  async function refreshSessionOnce(): Promise<void> {
    if (refreshInFlight.value) return refreshInFlight.value

    // TODO(FE-auth): wire to /api/v1/auth/refresh when backend contract fixed.
    refreshInFlight.value = Promise.resolve().finally(() => {
      refreshInFlight.value = null
    })

    return refreshInFlight.value
  }

  function clearSession() {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    session.value = null
    permissions.value = []
    orgAccess.value = []
    refreshInFlight.value = null
    tokenStorage.clear()
  }

  return {
    accessToken,
    refreshToken,
    user,
    session,
    permissions,
    orgAccess,
    storageMode,
    isAuthenticated,
    can,
    hydrateFromStorage,
    setSession,
    refreshSessionOnce,
    clearSession,
  }
})
