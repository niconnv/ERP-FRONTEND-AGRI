export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'download'
  | 'print'
  | 'post1'
  | 'post2'
  | 'post3'
  | 'other1'
  | 'other2'
  | 'other3'

export type PermissionCode = string

export interface AuthUser {
  uid: string
  username?: string
  name: string
  email: string
  roleids: string[]
  karyawanid?: string
  tenantId?: number
  org_access: string[]
}

export interface BackendAuthUser {
  ID?: number
  Username?: string
  Email?: string
  FullName?: string
  Roles?: string[] | null
}

export interface BackendLoginResponse {
  AccessToken: string
  RefreshToken: string
  ExpiresIn?: number
  User: BackendAuthUser
  Permissions?: PermissionCode[] | null
}

export type BackendAuthResponse = BackendLoginResponse & {
  TenantID?: number
}

export interface AuthSession {
  authenticated: boolean
  expires_in?: number | null
  expires_at?: string
  device_id?: string
  hydrated_at?: string
}

export interface LoginPayload {
  username: string
  password: string
  tenantId: number
}

export type MenuItemSource = 'backend' | 'active-seed' | 'future-registry'

export interface BackendMenuItem {
  id?: string | number
  key?: string
  code?: string
  label?: string
  title?: string
  name?: string
  path?: string
  route?: string
  url?: string
  icon?: string
  permission?: PermissionCode
  permission_code?: PermissionCode
  disabled?: boolean
  source?: MenuItemSource
  children?: BackendMenuItem[]
}

export interface MenuItem {
  id: string
  label: string
  path: string
  icon?: string
  permission?: PermissionCode
  disabled?: boolean
  source?: MenuItemSource
  children?: MenuItem[]
}

export interface BackendAccessMenuResponse {
  menu?: BackendMenuItem[]
  menus?: BackendMenuItem[]
  items?: BackendMenuItem[]
  permissions?: PermissionCode[]
}

export function mapBackendAuthUser(user: BackendAuthUser, tenantId?: number): AuthUser {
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
