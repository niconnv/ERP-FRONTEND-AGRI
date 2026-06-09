<script setup lang="ts">
import type { DataTableColumn, DataTablePaginationMeta, DataTableSortState } from '~/components/table/data-table.types'

definePageMeta({ permission: 'sdm.dashboard.view' })

interface SdmSampleRow extends Record<string, unknown> {
  id: string
  layer: string
  endpoint: string
  permission: string
  owner: string
  status: 'Placeholder' | 'Siap kontrak' | 'Menunggu API'
}

const { can } = usePermission()

const sort = ref<DataTableSortState>({ key: 'layer', direction: 'asc' })

const sampleRows: SdmSampleRow[] = [
  {
    id: 'sdm-persons',
    layer: 'Person',
    endpoint: '/api/v1/sdm/persons',
    permission: 'sdm.persons.view',
    owner: 'Master biodata',
    status: 'Siap kontrak',
  },
  {
    id: 'sdm-employments',
    layer: 'Employment',
    endpoint: '/api/v1/sdm/employments',
    permission: 'sdm.employments.view',
    owner: 'Riwayat kerja',
    status: 'Placeholder',
  },
  {
    id: 'sdm-placements',
    layer: 'Placement',
    endpoint: '/api/v1/sdm/placements',
    permission: 'sdm.placements.view',
    owner: 'Penempatan org',
    status: 'Menunggu API',
  },
]

const columns: DataTableColumn<SdmSampleRow>[] = [
  { key: 'layer', label: 'Layer', sortable: true, width: '140px' },
  { key: 'endpoint', label: 'Endpoint', sortable: true },
  { key: 'permission', label: 'Permission', sortable: true, width: '190px' },
  { key: 'owner', label: 'Owner Data', width: '160px' },
  { key: 'status', label: 'Status', align: 'center', width: '130px' },
]

const pagination: DataTablePaginationMeta = {
  page: 1,
  perPage: sampleRows.length,
  total: sampleRows.length,
  from: 1,
  to: sampleRows.length,
  hasMore: false,
}

const sortedRows = computed(() => {
  const direction = sort.value.direction === 'asc' ? 1 : -1
  return [...sampleRows].sort((left, right) => {
    const leftValue = String(left[sort.value.key] ?? '')
    const rightValue = String(right[sort.value.key] ?? '')
    return leftValue.localeCompare(rightValue) * direction
  })
})

function statusClass(status: SdmSampleRow['status']) {
  if (status === 'Siap kontrak') return 'erp-badge--success'
  if (status === 'Menunggu API') return 'erp-badge--info'
  return 'erp-badge--warn'
}
</script>

<template>
  <div class="erp-grid">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="erp-page-title">SDM</h1>
        <p class="erp-muted">Foundation SDM awal: sample aktif untuk persons, employments, placements.</p>
      </div>
      <button v-if="can('sdm.persons.create')" class="erp-btn erp-btn--primary" type="button">
        Tambah Karyawan
      </button>
    </div>

    <section class="erp-card">
      <div class="erp-card__header">SDM Data Foundation</div>
      <div class="erp-card__body">
        <DataTable
          :columns="columns"
          :rows="sortedRows"
          :sort="sort"
          :pagination="pagination"
          row-key="id"
          empty-text="Belum ada sample SDM"
          @sort="sort = $event"
        >
          <template #cell-status="{ row }">
            <span class="erp-badge" :class="statusClass(row.status)">{{ row.status }}</span>
          </template>
          <template #actions="{ row }">
            <button v-if="can(row.permission)" class="erp-btn erp-btn--ghost" type="button">
              View
            </button>
          </template>
        </DataTable>
      </div>
    </section>
  </div>
</template>
