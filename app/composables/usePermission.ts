import type { PermissionAction, PermissionCode } from '~/types/auth'

export function usePermission() {
  const auth = useAuthStore()

  function can(permission?: PermissionCode, action?: PermissionAction): boolean {
    // UX mirror only. Backend API remains final RBAC authority.
    return auth.can(permission, action)
  }

  function cannot(permission?: PermissionCode, action?: PermissionAction): boolean {
    return !can(permission, action)
  }

  return { can, cannot }
}
