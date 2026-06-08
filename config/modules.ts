export type ModuleId =
  | 'auth'
  | 'admn'
  | 'core'
  | 'sdm'
  | 'mya'
  | 'acc'
  | 'prc'
  | 'kbn'
  | 'pbk'
  | 'trk'
  | 'agr'
  | 'mkt'
  | 'crk'
  | 'lgl'
  | 'gis'
  | 'umm'
  | 'efl'

export interface FrontendModule {
  id: ModuleId
  label: string
  apiPrefix: string
  permissionPrefix: string
  enabled: boolean
  reason: string
}

export const ACTIVE_MODULES: FrontendModule[] = [
  {
    id: 'auth',
    label: 'Authentication',
    apiPrefix: '/auth',
    permissionPrefix: 'auth',
    enabled: true,
    reason: 'Core login, session, and RBAC API already available.',
  },
  {
    id: 'admn',
    label: 'Administrasi',
    apiPrefix: '/admn',
    permissionPrefix: 'admn',
    enabled: true,
    reason: 'ADMN backend module exists for user, role, and org admin.',
  },
  {
    id: 'core',
    label: 'Core Platform',
    apiPrefix: '/core',
    permissionPrefix: 'core',
    enabled: true,
    reason: 'Core backend services available as platform foundation.',
  },
  {
    id: 'sdm',
    label: 'Sumber Daya Manusia',
    apiPrefix: '/sdm',
    permissionPrefix: 'sdm',
    enabled: true,
    reason: 'SDM backend module exists and is in FE01 rollout scope.',
  },
]


export const FUTURE_MODULES: FrontendModule[] = [
  {
    id: 'mya',
    label: 'Management Yard & Asset',
    apiPrefix: '/mya',
    permissionPrefix: 'mya',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'acc',
    label: 'Accounting',
    apiPrefix: '/acc',
    permissionPrefix: 'acc',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'prc',
    label: 'Procurement',
    apiPrefix: '/prc',
    permissionPrefix: 'prc',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'kbn',
    label: 'Kebun',
    apiPrefix: '/kbn',
    permissionPrefix: 'kbn',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'pbk',
    label: 'Pabrik',
    apiPrefix: '/pbk',
    permissionPrefix: 'pbk',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'trk',
    label: 'Traksi',
    apiPrefix: '/trk',
    permissionPrefix: 'trk',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'agr',
    label: 'Agronomi',
    apiPrefix: '/agr',
    permissionPrefix: 'agr',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'mkt',
    label: 'Marketing',
    apiPrefix: '/mkt',
    permissionPrefix: 'mkt',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'crk',
    label: 'Contract & Risk',
    apiPrefix: '/crk',
    permissionPrefix: 'crk',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'lgl',
    label: 'Legal',
    apiPrefix: '/lgl',
    permissionPrefix: 'lgl',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'gis',
    label: 'Geographic Information System',
    apiPrefix: '/gis',
    permissionPrefix: 'gis',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'umm',
    label: 'Umum',
    apiPrefix: '/umm',
    permissionPrefix: 'umm',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
  {
    id: 'efl',
    label: 'E-Filing',
    apiPrefix: '/efl',
    permissionPrefix: 'efl',
    enabled: false,
    reason: 'Backend module not available in current FE01 rollout.',
  },
]

export const MODULES: FrontendModule[] = [...ACTIVE_MODULES, ...FUTURE_MODULES]

export function getActiveModules(): FrontendModule[] {
  return MODULES.filter((module) => module.enabled)
}

export function isModuleEnabled(moduleId: string): boolean {
  return MODULES.some((module) => module.id === moduleId && module.enabled)
}
