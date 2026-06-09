export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const auth = useAuthStore()
  const { can } = usePermission()
  const permission = to.meta.permission as string | undefined

  await auth.hydrateCurrentUser()

  if (!permission) return

  if (!auth.isAuthenticated) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (!can(permission)) {
    return abortNavigation({
      statusCode: 403,
      statusMessage: 'FORBIDDEN',
      message: 'Anda tidak punya izin untuk membuka halaman ini.',
    })
  }
})
