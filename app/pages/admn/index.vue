<script setup lang="ts">
definePageMeta({ permission: 'admn.dashboard.view' })

const router = useRouter()
const route = useRoute()

const tabs = [
  { name: 'Users', path: '/admn/users', permission: 'admn.users.view' },
  { name: 'Roles', path: '/admn/roles', permission: 'admn.roles.view' },
]

const { can } = usePermission()
const visibleTabs = computed(() => tabs.filter(t => can(t.permission)))
</script>

<template>
  <div class="erp-grid">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="erp-page-title">Admin / ADMN</h1>
        <p class="erp-muted">User, role, menu, permission management.</p>
      </div>
    </div>

    <section class="erp-card">
      <div class="erp-card__header">
        <nav class="flex gap-4 border-b border-gray-200 -mb-px">
          <NuxtLink
            v-for="tab in visibleTabs"
            :key="tab.path"
            :to="tab.path"
            class="px-4 py-2 border-b-2 font-medium text-sm transition-colors"
            :class="route.path.startsWith(tab.path) 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
          >
            {{ tab.name }}
          </NuxtLink>
        </nav>
      </div>

      <div class="erp-card__body">
        <p class="text-gray-600">
          Select a tab above to manage users or roles.
        </p>
      </div>
    </section>
  </div>
</template>
