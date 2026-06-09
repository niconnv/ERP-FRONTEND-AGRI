<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { useFormDialog } from '~/composables/useFormDialog'
import { useColumnVisibility } from '~/composables/useColumnVisibility'
import { useFilter } from '~/composables/useFilter'
import RoleFormDialog from '~/components/forms/RoleFormDialog.vue'
import PermissionMatrixDialog from '~/components/forms/PermissionMatrixDialog.vue'

definePageMeta({ permission: 'admn.roles.view' })

const { can } = usePermission()
const { columnFilters, setFilter, getFilter } = useFilter()

// --- Column helper + definitions ---
interface RoleRow {
  id: number
  name: string
  description: string
  [key: string]: unknown
}

const columnHelper = createColumnHelper<RoleRow>()

const columns = computed(() => [
  columnHelper.accessor('id', {
    header: 'ID',
    cell: (info) => info.getValue(),
    enableSorting: true,
    meta: { width: '80px', align: 'center' },
    size: 80,
  }),
  columnHelper.accessor('name', {
    header: 'Role Name',
    cell: (info) => info.getValue(),
    enableSorting: true,
    meta: { width: '200px' },
    size: 200,
  }),
  columnHelper.accessor('description', {
    header: 'Description',
    cell: (info) => info.getValue() || '-',
    enableSorting: false,
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'flex gap-2 justify-center' }, [
      can('admn.roles.edit') && h('button', {
        class: 'erp-btn erp-btn--sm erp-btn--secondary',
        type: 'button',
        onClick: () => handleEdit(row),
      }, 'Edit'),
      can('admn.roles.view') && h('button', {
        class: 'erp-btn erp-btn--sm erp-btn--info',
        type: 'button',
        onClick: () => handlePermissions(row),
      }, 'Permissions'),
      can('admn.roles.delete') && h('button', {
        class: 'erp-btn erp-btn--sm erp-btn--danger',
        type: 'button',
        onClick: () => handleDelete(row),
      }, 'Delete'),
    ]),
    meta: { width: '250px', align: 'center' },
    size: 250,
  }),
])

// --- DataTable ---
const { table, loading, error, refresh, totalCount, pageCount, page, search } = useDataTable<RoleRow>(
  '/core/roles',
  columns.value,
  20,
  columnFilters as any,
)

// --- Column Visibility ---
const { visibility: columnVisibility } = useColumnVisibility('admn-roles', [
  'id',
  'name',
  'description',
  'actions',
])

// Sync visibility to table
watch(columnVisibility, (vis) => {
  table.setColumnVisibility(vis)
}, { immediate: true })

// --- Form Dialog ---
const formDialog = useFormDialog<RoleRow>({
  async onSubmit(data, mode) {
    const endpoint = mode === 'create' ? '/core/roles' : `/core/roles/${data.id}`
    const method = mode === 'create' ? 'POST' : 'PUT'
    
    await useApi(endpoint, {
      method,
      body: data,
    })
    
    await refresh()
  },
  async onDelete(item) {
    await useApi(`/core/roles/${item.id}`, {
      method: 'DELETE',
    })
    
    await refresh()
  },
})

const permissionDialogOpen = ref(false)
const selectedRoleForPermissions = ref<RoleRow | null>(null)
const permissionSubmitting = ref(false)

function handleCreate() {
  formDialog.open()
}

function handleEdit(row: any) {
  formDialog.edit(row.original as RoleRow)
}

function handlePermissions(row: any) {
  selectedRoleForPermissions.value = row.original as RoleRow
  permissionDialogOpen.value = true
}

function handleEditPermissionsFromForm(roleId: number) {
  const role = table.getRowModel().rows.find(r => r.original.id === roleId)?.original
  if (role) {
    formDialog.close()
    handlePermissions({ original: role })
  }
}

async function handlePermissionSubmit(roleId: number, permissionIds: number[]) {
  permissionSubmitting.value = true
  try {
    await useApi(`/core/roles/${roleId}/permissions`, {
      method: 'POST',
      body: { permission_ids: permissionIds },
    })
    permissionDialogOpen.value = false
    await refresh()
  } catch (err) {
    console.error('Failed to update permissions', err)
  } finally {
    permissionSubmitting.value = false
  }
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">ADMN · Roles</h1>
        <p class="erp-muted">Role and permission matrix management.</p>
      </div>
      <button 
        v-if="can('admn.roles.create')" 
        class="erp-btn erp-btn--primary" 
        type="button" 
        @click="handleCreate"
      >
        Create Role
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        <span>Roles ({{ totalCount }})</span>
        <div class="flex items-center gap-2">
          <input
            v-model="search"
            class="erp-input erp-input--sm"
            type="search"
            placeholder="Search roles..."
            style="width:200px"
          />
        </div>
      </div>

      <div class="erp-card__body">
        <LoadingState v-if="loading" />
        <ErrorState v-else-if="error" :error="error" @retry="refresh" />
        <EmptyState v-else-if="totalCount === 0" message="No roles found" />
        <div v-else>
          <DataTable :table="table" />
          <TablePagination
            v-model:page="page"
            :page-count="pageCount"
            :total-count="totalCount"
          />
        </div>
      </div>
    </section>

    <!-- Role Form Dialog -->
    <RoleFormDialog
      :open="formDialog.isOpen.value"
      :mode="formDialog.mode.value"
      :initial-data="formDialog.data.value"
      :submitting="formDialog.submitting.value"
      @close="formDialog.close"
      @submit="formDialog.submit"
      @delete="formDialog.handleDelete"
      @edit-permissions="handleEditPermissionsFromForm"
    />

    <!-- Permission Matrix Dialog -->
    <PermissionMatrixDialog
      :open="permissionDialogOpen"
      :role-id="selectedRoleForPermissions?.id"
      :role-name="selectedRoleForPermissions?.name"
      :submitting="permissionSubmitting"
      @close="permissionDialogOpen = false"
      @submit="handlePermissionSubmit"
    />
  </div>
</template>
