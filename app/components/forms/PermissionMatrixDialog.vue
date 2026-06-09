<script setup lang="ts">
interface Permission {
  id: number
  code: string
  description: string
}

interface Props {
  open: boolean
  roleId?: number | null
  roleName?: string
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  roleId: null,
  roleName: '',
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [roleId: number, permissionIds: number[]]
}>()

const loading = ref(false)
const allPermissions = ref<Permission[]>([])
const selectedPermissionIds = ref<Set<number>>(new Set())

// Group permissions by module (e.g., "core", "sdm", "acc")
const groupedPermissions = computed(() => {
  const groups: Record<string, Permission[]> = {}
  
  allPermissions.value.forEach(perm => {
    const module = perm.code.split('.')[0] || 'other'
    if (!groups[module]) groups[module] = []
    groups[module].push(perm)
  })
  
  return groups
})

// Fetch all permissions and role's current permissions
watch(() => props.roleId, async (roleId) => {
  if (roleId && props.open) {
    await fetchData(roleId)
  }
}, { immediate: true })

async function fetchData(roleId: number) {
  loading.value = true
  try {
    // Fetch all available permissions
    const permsResponse = await useApi<Permission[]>('/core/permissions')
    allPermissions.value = permsResponse
    
    // Fetch role's current permissions
    const rolePermsResponse = await useApi<{ permissions: string[] }>(`/core/roles/${roleId}/permissions`)
    const roleCodes = new Set(rolePermsResponse.permissions)
    
    // Set selected IDs based on role's current permission codes
    selectedPermissionIds.value = new Set(
      allPermissions.value.filter(p => roleCodes.has(p.code)).map(p => p.id)
    )
  } catch (err) {
    console.error('Failed to load permissions', err)
  } finally {
    loading.value = false
  }
}

function togglePermission(permId: number) {
  if (selectedPermissionIds.value.has(permId)) {
    selectedPermissionIds.value.delete(permId)
  } else {
    selectedPermissionIds.value.add(permId)
  }
}

function toggleModule(module: string, select: boolean) {
  const modulePerms = groupedPermissions.value[module] || []
  modulePerms.forEach(perm => {
    if (select) {
      selectedPermissionIds.value.add(perm.id)
    } else {
      selectedPermissionIds.value.delete(perm.id)
    }
  })
}

function isModuleFullySelected(module: string): boolean {
  const modulePerms = groupedPermissions.value[module] || []
  return modulePerms.length > 0 && modulePerms.every(p => selectedPermissionIds.value.has(p.id))
}

function handleSubmit() {
  if (!props.roleId) return
  emit('submit', props.roleId, Array.from(selectedPermissionIds.value))
}

function handleClose() {
  selectedPermissionIds.value.clear()
  emit('close')
}
</script>

<template>
  <div v-if="open" class="erp-modal-overlay" @click.self="handleClose">
    <div class="erp-modal erp-modal--xl">
      <div class="erp-modal__header">
        <h3 class="erp-modal__title">
          Edit Permissions: {{ roleName }}
        </h3>
        <button
          type="button"
          class="erp-modal__close"
          :disabled="submitting"
          @click="handleClose"
        >
          ×
        </button>
      </div>

      <div class="erp-modal__body">
        <LoadingState v-if="loading" />
        <div v-else class="space-y-4">
          <p class="text-sm text-gray-600">
            Select permissions for this role. Permissions are grouped by module.
          </p>

          <div v-for="(perms, module) in groupedPermissions" :key="module" class="border rounded-lg p-4">
            <div class="flex items-center justify-between mb-3">
              <h4 class="font-semibold text-lg uppercase">{{ module }}</h4>
              <div class="flex gap-2">
                <button
                  type="button"
                  class="erp-btn erp-btn--xs erp-btn--secondary"
                  @click="toggleModule(module, true)"
                >
                  Select All
                </button>
                <button
                  type="button"
                  class="erp-btn erp-btn--xs erp-btn--secondary"
                  @click="toggleModule(module, false)"
                >
                  Deselect All
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
              <label
                v-for="perm in perms"
                :key="perm.id"
                class="flex items-start gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  :checked="selectedPermissionIds.has(perm.id)"
                  class="erp-checkbox mt-0.5"
                  @change="togglePermission(perm.id)"
                />
                <div class="text-sm">
                  <div class="font-medium">{{ perm.code }}</div>
                  <div class="text-gray-500 text-xs">{{ perm.description }}</div>
                </div>
              </label>
            </div>
          </div>

          <div class="mt-4 p-3 bg-gray-50 border rounded">
            <p class="text-sm text-gray-700">
              <strong>Selected:</strong> {{ selectedPermissionIds.size }} / {{ allPermissions.length }} permissions
            </p>
          </div>
        </div>
      </div>

      <div class="erp-modal__footer">
        <button
          type="button"
          class="erp-btn erp-btn--secondary"
          :disabled="submitting"
          @click="handleClose"
        >
          Cancel
        </button>
        <button
          type="button"
          class="erp-btn erp-btn--primary"
          :disabled="submitting || loading"
          @click="handleSubmit"
        >
          {{ submitting ? 'Saving...' : 'Save Permissions' }}
        </button>
      </div>
    </div>
  </div>
</template>
