export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const auth = useAuthStore()
  const publicPaths = ['/login']
  const isPublic = publicPaths.includes(to.path)

  auth.hydrateFromStorage()

  if (!auth.isAuthenticated) {
    if (!isPublic) return navigateTo('/login')
    return
  }

  if (to.path === '/login') {
    return navigateTo('/')
  }

  const requiredPermission = to.meta.permission as string | undefined
  if (requiredPermission && !auth.can(requiredPermission)) {
    // Frontend RBAC is UX mirror only; backend remains final authority.
    return navigateTo('/')
  }
})
