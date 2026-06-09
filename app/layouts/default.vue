<script setup lang="ts">
const auth = useAuthStore()
const menu = useMenuStore()
const route = useRoute()

const routeTitleMap: Record<string, string> = {
  '/': 'Dashboard',
  '/admn': 'Admin',
  '/sdm': 'SDM',
}

const pageTitle = computed(() => routeTitleMap[route.path] ?? 'ERP Agri')
const userName = computed(() => auth.user?.name ?? 'Operator')

onMounted(() => {
  if (auth.isAuthenticated) void menu.loadBackendMenu()
})

watch(
  () => auth.isAuthenticated,
  (authenticated) => {
    if (authenticated) void menu.loadBackendMenu()
    else menu.clearBackendMenu()
  },
)

async function handleLogout() {
  await auth.logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="erp-shell">
    <aside class="erp-sidebar">
      <div class="erp-sidebar__brand">
        <span class="erp-sidebar__logo">EA</span>
        <div class="erp-sidebar__brand-text">
          <strong>ERP Agri</strong>
          <span>Core · ADMN · SDM</span>
        </div>
      </div>

      <nav class="erp-nav" aria-label="Main navigation">
        <template v-for="item in menu.items" :key="item.id">
          <NuxtLink
            :to="item.path"
            class="erp-nav__item"
            :class="{ 'erp-nav__item--active': route.path === item.path }"
          >
            <span class="erp-nav__icon" aria-hidden="true">•</span>
            <span class="erp-truncate">{{ item.label }}</span>
          </NuxtLink>
          <NuxtLink
            v-for="child in item.children ?? []"
            :key="child.id"
            :to="child.path"
            class="erp-nav__item erp-nav__item--child"
            :class="{ 'erp-nav__item--active': route.path === child.path }"
          >
            <span class="erp-nav__icon" aria-hidden="true">›</span>
            <span class="erp-truncate">{{ child.label }}</span>
          </NuxtLink>
        </template>

        <div v-if="menu.error" class="erp-nav__hint">
          {{ menu.error }}
        </div>
        <div v-else-if="menu.usingFallback" class="erp-nav__hint">
          Dev fallback active-seed; backend /core/auth/access-menu belum tersedia.
        </div>

        <div class="erp-nav__section">Future</div>
        <span
          v-for="item in menu.future"
          :key="item.id"
          class="erp-nav__item erp-nav__item--disabled"
        >
          <span class="erp-nav__icon" aria-hidden="true">○</span>
          <span class="erp-truncate">{{ item.label }}</span>
        </span>
      </nav>
    </aside>

    <main class="erp-main">
      <header class="erp-topbar">
        <div class="erp-topbar__left">
          <button class="erp-icon-btn" type="button" aria-label="Toggle sidebar placeholder">☰</button>
          <div class="erp-breadcrumb" aria-label="Breadcrumb">
            <span>ERP Agri</span>
            <span>/</span>
            <strong>{{ pageTitle }}</strong>
          </div>
        </div>

        <div class="erp-topbar__right">
          <label class="erp-search" aria-label="Global search placeholder">
            <span>⌕</span>
            <input type="search" placeholder="Search menu/data..." disabled>
          </label>
          <button class="erp-icon-btn erp-icon-btn--badge" type="button" aria-label="Notifications placeholder">🔔</button>
          <div class="erp-user-chip">
            <span class="erp-user-chip__avatar">{{ userName.charAt(0).toUpperCase() }}</span>
            <span class="erp-truncate">{{ userName }}</span>
          </div>
          <button class="erp-btn erp-btn--sm" type="button" @click="handleLogout">Logout</button>
        </div>
      </header>

      <section class="erp-content">
        <slot />
      </section>
    </main>
  </div>
</template>
