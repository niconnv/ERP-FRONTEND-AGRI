import { defineStore } from 'pinia'
import type { MenuItem } from '~/types/auth'

const activeSeedMenu: MenuItem[] = [
  { id: 'home', label: 'Home', path: '/', permission: 'core.home.view', source: 'active-seed' },
  { id: 'admn', label: 'Admin', path: '/admn', permission: 'admn.dashboard.view', source: 'active-seed' },
  { id: 'sdm', label: 'SDM', path: '/sdm', permission: 'sdm.dashboard.view', source: 'active-seed' },
]

const futureRegistry: MenuItem[] = [
  { id: 'acc', label: 'Keuangan', path: '/future/acc', disabled: true, source: 'future-registry' },
  { id: 'prc', label: 'Pengadaan', path: '/future/prc', disabled: true, source: 'future-registry' },
  { id: 'kbn', label: 'Kebun', path: '/future/kbn', disabled: true, source: 'future-registry' },
  { id: 'pbk', label: 'Pabrik', path: '/future/pbk', disabled: true, source: 'future-registry' },
  { id: 'trk', label: 'Traksi', path: '/future/trk', disabled: true, source: 'future-registry' },
]

export const useMenuStore = defineStore('menu', () => {
  const backendItems = ref<MenuItem[] | null>(null)
  const future = ref<MenuItem[]>(futureRegistry)

  const items = computed(() => backendItems.value ?? activeSeedMenu)

  function setBackendMenu(menuTree: MenuItem[]) {
    backendItems.value = menuTree.map((item) => ({ ...item, source: 'backend' }))
  }

  function clearBackendMenu() {
    backendItems.value = null
  }

  return { items, future, setBackendMenu, clearBackendMenu }
})
