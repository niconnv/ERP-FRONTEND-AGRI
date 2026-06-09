export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return

  const auth = useAuthStore()
  const publicPaths = ['/login']
  const isPublic = publicPaths.includes(to.path)

  auth.hydrateFromStorage()

  if (!auth.isAuthenticated && !isPublic) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (auth.isAuthenticated && to.path === '/login') {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') && !to.query.redirect.startsWith('//')
      ? to.query.redirect
      : '/'
    return navigateTo(redirect)
  }
})
