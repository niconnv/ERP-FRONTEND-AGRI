export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const auth = useAuthStore()
  const { can } = usePermission()
  const permission = to.meta.permission as string | undefined

  auth.hydrateFromStorage()

  if (!permission) return
  if (!can(permission)) {
    // Frontend RBAC is UX mirror only; backend remains final authority.
    return abortNavigation({
      statusCode: 403,
      statusMessage: 'FORBIDDEN',
      message: 'Anda tidak punya izin untuk membuka halaman ini.',
    })
  }
})
