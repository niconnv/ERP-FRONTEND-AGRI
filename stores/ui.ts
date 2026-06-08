import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', () => {
  const sidebarCollapsed = ref(false)
  const activeOrg = ref<string | null>(null)
  const density = ref<'normal' | 'dense'>('normal')

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setActiveOrg(orgCode: string | null) {
    activeOrg.value = orgCode
  }

  return { sidebarCollapsed, activeOrg, density, toggleSidebar, setActiveOrg }
})
