import { defineStore } from 'pinia'
import type { BackendAccessMenuResponse, BackendMenuItem, MenuItem } from '~/types/auth'

const activeSeedMenu: MenuItem[] = [
  { id: 'home', label: 'Home', path: '/', permission: 'core.home.view', source: 'active-seed' },
  { id: 'admn', label: 'Admin', path: '/admn', permission: 'admn.dashboard.view', source: 'active-seed' },
  {
    id: 'sdm',
    label: 'SDM',
    path: '/sdm',
    permission: 'sdm.dashboard.view',
    source: 'active-seed',
    children: [
      { id: 'sdm-persons', label: 'Persons', path: '/sdm/persons', permission: 'sdm.persons.view', source: 'active-seed' },
      { id: 'sdm-employments', label: 'Employments', path: '/sdm/employments', permission: 'sdm.employments.view', source: 'active-seed' },
      { id: 'sdm-placements', label: 'Placements', path: '/sdm/placements', permission: 'sdm.placements.view', source: 'active-seed' },
    ],
  },
]

const futureRegistry: MenuItem[] = [
  { id: 'acc', label: 'Keuangan', path: '/future/acc', disabled: true, source: 'future-registry' },
  { id: 'prc', label: 'Pengadaan', path: '/future/prc', disabled: true, source: 'future-registry' },
  { id: 'kbn', label: 'Kebun', path: '/future/kbn', disabled: true, source: 'future-registry' },
  { id: 'pbk', label: 'Pabrik', path: '/future/pbk', disabled: true, source: 'future-registry' },
  { id: 'trk', label: 'Traksi', path: '/future/trk', disabled: true, source: 'future-registry' },
]

function getBackendMenuPayload(payload: BackendAccessMenuResponse): BackendMenuItem[] {
  return payload.menu ?? payload.menus ?? payload.items ?? []
}

function normalizeBackendMenu(items: BackendMenuItem[]): MenuItem[] {
  return items
    .map((item, index) => {
      const id = String(item.id ?? item.key ?? item.code ?? item.path ?? `backend-menu-${index}`)
      const label = item.label ?? item.title ?? item.name ?? id
      const path = item.path ?? item.route ?? item.url ?? '#'
      const children = item.children?.length ? normalizeBackendMenu(item.children) : undefined

      return {
        id,
        label,
        path,
        icon: item.icon,
        permission: item.permission ?? item.permission_code,
        disabled: item.disabled ?? path === '#',
        source: 'backend' as const,
        children,
      }
    })
    .filter((item) => item.label && item.path)
}

export const useMenuStore = defineStore('menu', () => {
  const backendItems = ref<MenuItem[] | null>(null)
  const future = ref<MenuItem[]>(futureRegistry)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastLoadedFromBackend = ref(false)

  const items = computed(() => backendItems.value ?? activeSeedMenu)
  const usingFallback = computed(() => backendItems.value === null)

  function setBackendMenu(menuTree: MenuItem[]) {
    backendItems.value = menuTree.map((item) => ({ ...item, source: 'backend' }))
    lastLoadedFromBackend.value = true
    error.value = null
  }

  function setBackendAccess(payload: BackendAccessMenuResponse) {
    const normalized = normalizeBackendMenu(getBackendMenuPayload(payload))
    if (normalized.length > 0) setBackendMenu(normalized)
    return normalized.length
  }

  function clearBackendMenu() {
    backendItems.value = null
    lastLoadedFromBackend.value = false
  }

  async function loadBackendMenu() {
    loading.value = true
    error.value = null

    try {
      const response = await useApi<BackendAccessMenuResponse>('/core/auth/access-menu')
      const count = response.data ? setBackendAccess(response.data) : 0
      if (count === 0) clearBackendMenu()
      return count
    } catch (err) {
      const apiError = err as { message?: string; code?: string }
      error.value = apiError.message ?? apiError.code ?? 'Backend menu belum tersedia; dev fallback active-seed dipakai.'
      clearBackendMenu()
      return 0
    } finally {
      loading.value = false
    }
  }

  return {
    items,
    future,
    loading,
    error,
    lastLoadedFromBackend,
    usingFallback,
    setBackendMenu,
    setBackendAccess,
    clearBackendMenu,
    loadBackendMenu,
  }
})
