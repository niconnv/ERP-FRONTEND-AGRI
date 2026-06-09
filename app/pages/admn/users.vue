<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { useFormDialog } from '~/composables/useFormDialog'
import { useColumnVisibility } from '~/composables/useColumnVisibility'
import { useFilter } from '~/composables/useFilter'
import UserFormDialog from '~/components/forms/UserFormDialog.vue'

definePageMeta({ permission: 'admn.users.view' })

const { can } = usePermission()
const { columnFilters, setFilter, getFilter } = useFilter()

// --- Column helper + definitions ---
interface UserRow {
  id: number
  username: string
  email: string
  full_name: string
  is_active: boolean
  [key: string]: unknown
}

const columnHelper = createColumnHelper<UserRow>()

const columns = computed(() => [
  columnHelper.accessor('id', {
    header: 'ID',
    cell: (info) => info.getValue(),
    enableSorting: true,
    meta: { width: '80px', align: 'center' },
    size: 80,
  }),
  columnHelper.accessor('username', {
    header: 'Username',
    cell: (info) => info.getValue(),
    enableSorting: true,
    meta: { width: '150px' },
    size: 150,
  }),
  columnHelper.accessor('full_name', {
    header: 'Full Name',
    cell: (info) => info.getValue() || '-',
    enableSorting: true,
  }),
  columnHelper.accessor('email', {
    header: 'Email',
    cell: (info) => info.getValue() || '-',
    enableSorting: false,
    meta: { width: '200px' },
    size: 200,
  }),
  columnHelper.accessor('is_active', {
    header: 'Status',
    cell: (info) => info.getValue() ? 'Active' : 'Inactive',
    enableSorting: false,
    meta: { width: '100px', align: 'center' },
    size: 100,
  }),
  columnHelper.display({
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => h('div', { class: 'flex gap-2 justify-center' }, [
      can('admn.users.edit') && h('button', {
        class: 'erp-btn erp-btn--sm erp-btn--secondary',
        type: 'button',
        onClick: () => handleEdit(row),
      }, 'Edit'),
      can('admn.users.delete') && h('button', {
        class: 'erp-btn erp-btn--sm erp-btn--danger',
        type: 'button',
        onClick: () => handleDelete(row),
      }, 'Delete'),
    ]),
    meta: { width: '150px', align: 'center' },
    size: 150,
  }),
])

// --- DataTable ---
const { table, loading, error, refresh, totalCount, pageCount, page, search } = useDataTable<UserRow>(
  '/core/users',
  columns.value,
  20,
  columnFilters as any,
)

// --- Column Visibility ---
const { visibility: columnVisibility } = useColumnVisibility('admn-users', [
  'id',
  'username',
  'full_name',
  'email',
  'is_active',
  'actions',
])

// Sync visibility to table
watch(columnVisibility, (vis) => {
  table.setColumnVisibility(vis)
}, { immediate: true })

// --- Form Dialog ---
const formDialog = useFormDialog<UserRow>({
  async onSubmit(data, mode) {
    const endpoint = mode === 'create' ? '/core/users' : `/core/users/${data.id}`
    const method = mode === 'create' ? 'POST' : 'PUT'
    
    await useApi(endpoint, {
      method,
      body: data,
    })
    
    await refresh()
  },
  async onDelete(item) {
    await useApi(`/core/users/${item.id}`, {
      method: 'DELETE',
    })
    
    await refresh()
  },
})

function handleCreate() {
  formDialog.open()
}

function handleEdit(row: any) {
  formDialog.edit(row.original as UserRow)
}

async function handleResetPassword(userId: number) {
  try {
    // TODO: implement reset password endpoint when available
    console.log('Reset password for user', userId)
    alert('Password reset functionality not yet implemented')
  } catch (err) {
    console.error('Password reset failed', err)
  }
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">ADMN · Users</h1>
        <p class="erp-muted">User management with roles and permissions.</p>
      </div>
      <button 
        v-if="can('admn.users.create')" 
        class="erp-btn erp-btn--primary" 
        type="button" 
        @click="handleCreate"
      >
        Create User
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        <span>Users ({{ totalCount }})</span>
        <div class="flex items-center gap-2">
          <!-- Status filter -->
          <select
            :value="getFilter('is_active') as string ?? ''"
            class="erp-input erp-input--sm"
            style="width:120px"
            @change="setFilter('is_active', ($event.target as HTMLSelectElement).value || undefined)"
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          <input
            v-model="search"
            class="erp-input erp-input--sm"
            type="search"
            placeholder="Search users..."
            style="width:200px"
          />
        </div>
      </div>

      <div class="erp-card__body">
        <LoadingState v-if="loading" />
        <ErrorState v-else-if="error" :error="error" @retry="refresh" />
        <EmptyState v-else-if="totalCount === 0" message="No users found" />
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

    <!-- User Form Dialog -->
    <UserFormDialog
      :open="formDialog.isOpen.value"
      :mode="formDialog.mode.value"
      :initial-data="formDialog.data.value"
      :submitting="formDialog.submitting.value"
      @close="formDialog.close"
      @submit="formDialog.submit"
      @delete="formDialog.handleDelete"
      @reset-password="handleResetPassword"
    />
  </div>
</template>
