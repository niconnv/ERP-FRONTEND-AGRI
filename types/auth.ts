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
  name: string
  email: string
  roleids: string[]
  karyawanid?: string
  org_access: string[]
}

export interface AuthSession {
  authenticated: boolean
  expires_at?: string
  device_id?: string
}

export interface MenuItem {
  id: string
  label: string
  path: string
  icon?: string
  permission?: PermissionCode
  disabled?: boolean
  source?: 'backend' | 'active-seed' | 'future-registry'
  children?: MenuItem[]
}
