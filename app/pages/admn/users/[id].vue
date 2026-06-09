<script setup lang="ts">
definePageMeta({ permission: 'admn.users.view' })

const route = useRoute()
const router = useRouter()
const { can } = usePermission()

interface User {
  id: number
  username: string
  email: string
  full_name: string
  is_active: boolean
  created_at?: string
  updated_at?: string
}

interface Role {
  id: number
  name: string
  description: string
}

interface AuditLog {
  id: number
  action: string
  timestamp: string
  ip_address: string
  user_agent: string
}

const userId = computed(() => parseInt(route.params.id as string))
const loading = ref(true)
const user = ref<User | null>(null)
const userRoles = ref<Role[]>([])
const auditLogs = ref<AuditLog[]>([])
const allRoles = ref<Role[]>([])

const assignRoleDialogOpen = ref(false)
const selectedRoleId = ref<number | null>(null)

onMounted(async () => {
  await fetchUserData()
})

async function fetchUserData() {
  loading.value = true
  try {
    // Fetch user details
    user.value = await useApi<User>(`/core/users/${userId.value}`)
    
    // Fetch user's roles (TODO: implement endpoint when available)
    // userRoles.value = await useApi<Role[]>(`/core/users/${userId.value}/roles`)
    
    // Fetch audit logs (TODO: implement endpoint when available)
    // auditLogs.value = await useApi<AuditLog[]>(`/core/audit/user/${userId.value}`)
    
    // Fetch all roles for assignment dropdown
    allRoles.value = await useApi<Role[]>('/core/roles')
  } catch (err) {
    console.error('Failed to load user data', err)
  } finally {
    loading.value = false
  }
}

async function handleAssignRole() {
  if (!selectedRoleId.value) return
  
  try {
    // TODO: implement role assignment endpoint
    // await useApi(`/core/users/${userId.value}/roles`, {
    //   method: 'POST',
    //   body: { role_id: selectedRoleId.value },
    // })
    
    alert('Role assignment not yet implemented in backend')
    assignRoleDialogOpen.value = false
    await fetchUserData()
  } catch (err) {
    console.error('Failed to assign role', err)
  }
}

async function handleRevokeRole(roleId: number) {
  if (!confirm('Revoke this role from user?')) return
  
  try {
    // TODO: implement role revocation endpoint
    // await useApi(`/core/users/${userId.value}/roles/${roleId}`, {
    //   method: 'DELETE',
    // })
    
    alert('Role revocation not yet implemented in backend')
    await fetchUserData()
  } catch (err) {
    console.error('Failed to revoke role', err)
  }
}

function goBack() {
  router.push('/admn/users')
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="erp-btn erp-btn--secondary erp-btn--sm"
          @click="goBack"
        >
          ← Back
        </button>
        <div>
          <h1 class="erp-page-title">User Detail</h1>
          <p class="erp-muted">User profile, roles, and activity log.</p>
        </div>
      </div>
    </header>

    <LoadingState v-if="loading" />
    <div v-else-if="user" class="space-y-4">
      <!-- User Profile Card -->
      <section class="erp-card">
        <div class="erp-card__header">User Profile</div>
        <div class="erp-card__body">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm font-medium text-gray-600">Username</label>
              <p class="text-lg">{{ user.username }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">Full Name</label>
              <p class="text-lg">{{ user.full_name }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">Email</label>
              <p class="text-lg">{{ user.email }}</p>
            </div>
            <div>
              <label class="text-sm font-medium text-gray-600">Status</label>
              <p class="text-lg">
                <span
                  class="erp-badge"
                  :class="user.is_active ? 'erp-badge--success' : 'erp-badge--warn'"
                >
                  {{ user.is_active ? 'Active' : 'Inactive' }}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Role Assignment Card -->
      <section class="erp-card">
        <div class="erp-card__header">
          <span>Assigned Roles</span>
          <button
            v-if="can('admn.users.edit')"
            type="button"
            class="erp-btn erp-btn--sm erp-btn--primary"
            @click="assignRoleDialogOpen = true"
          >
            Assign Role
          </button>
        </div>
        <div class="erp-card__body">
          <div v-if="userRoles.length === 0" class="text-gray-500 text-center py-8">
            No roles assigned yet. (Role assignment API not yet implemented)
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="role in userRoles"
              :key="role.id"
              class="flex items-center justify-between p-3 border rounded"
            >
              <div>
                <div class="font-medium">{{ role.name }}</div>
                <div class="text-sm text-gray-600">{{ role.description }}</div>
              </div>
              <button
                v-if="can('admn.users.edit')"
                type="button"
                class="erp-btn erp-btn--sm erp-btn--danger"
                @click="handleRevokeRole(role.id)"
              >
                Revoke
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Audit Log Card -->
      <section class="erp-card">
        <div class="erp-card__header">Recent Activity</div>
        <div class="erp-card__body">
          <div v-if="auditLogs.length === 0" class="text-gray-500 text-center py-8">
            No recent activity. (Audit log API not yet fully wired)
          </div>
          <div v-else class="space-y-2">
            <div
              v-for="log in auditLogs"
              :key="log.id"
              class="p-3 border-l-4 border-blue-400 bg-gray-50"
            >
              <div class="flex items-center justify-between">
                <div class="font-medium">{{ log.action }}</div>
                <div class="text-sm text-gray-500">{{ log.timestamp }}</div>
              </div>
              <div class="text-sm text-gray-600 mt-1">
                IP: {{ log.ip_address }} • {{ log.user_agent }}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Assign Role Dialog -->
    <div v-if="assignRoleDialogOpen" class="erp-modal-overlay" @click.self="assignRoleDialogOpen = false">
      <div class="erp-modal erp-modal--sm">
        <div class="erp-modal__header">
          <h3 class="erp-modal__title">Assign Role</h3>
          <button
            type="button"
            class="erp-modal__close"
            @click="assignRoleDialogOpen = false"
          >
            ×
          </button>
        </div>
        <div class="erp-modal__body">
          <div class="erp-form-group">
            <label for="role-select" class="erp-label erp-label--required">Select Role</label>
            <select
              id="role-select"
              v-model="selectedRoleId"
              class="erp-input"
            >
              <option :value="null">-- Choose role --</option>
              <option v-for="role in allRoles" :key="role.id" :value="role.id">
                {{ role.name }} - {{ role.description }}
              </option>
            </select>
          </div>
        </div>
        <div class="erp-modal__footer">
          <button
            type="button"
            class="erp-btn erp-btn--secondary"
            @click="assignRoleDialogOpen = false"
          >
            Cancel
          </button>
          <button
            type="button"
            class="erp-btn erp-btn--primary"
            :disabled="!selectedRoleId"
            @click="handleAssignRole"
          >
            Assign
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
