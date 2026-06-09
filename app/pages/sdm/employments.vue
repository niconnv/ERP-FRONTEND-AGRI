<script setup lang="ts">
import type { DataTableColumn, DataTablePaginationMeta, DataTableSortState } from '~/components/table/data-table.types'

interface EmploymentRow extends Record<string, unknown> {
  id: string
  noInduk: string
  name: string
  type: string
  joinDate: string
  contractEnd: string
  status: 'Permanent' | 'Contract' | 'Probation'
}

definePageMeta({ permission: 'sdm.employments.view' })

const { can } = usePermission()
const sort = ref<DataTableSortState>({ key: 'name', direction: 'asc' })
const selected = ref<EmploymentRow | null>(null)

const rows: EmploymentRow[] = [
  { id: 'e-001', noInduk: 'sdm0001', name: 'Andi Saputra', type: 'SKU', joinDate: '2021-01-10', contractEnd: '-', status: 'Permanent' },
  { id: 'e-002', noInduk: 'sdm0002', name: 'Maya Lestari', type: 'PKWT', joinDate: '2024-07-01', contractEnd: '2026-06-30', status: 'Contract' },
  { id: 'e-003', noInduk: 'sdm0004', name: 'Rina Oktavia', type: 'Probation', joinDate: '2026-05-01', contractEnd: '2026-08-01', status: 'Probation' },
]

const columns: DataTableColumn<EmploymentRow>[] = [
  { key: 'noInduk', label: 'No Induk', sortable: true, width: '120px' },
  { key: 'name', label: 'Nama', sortable: true },
  { key: 'type', label: 'Tipe', width: '100px' },
  { key: 'joinDate', label: 'Masuk', sortable: true, width: '120px' },
  { key: 'contractEnd', label: 'Akhir Kontrak', width: '130px' },
  { key: 'status', label: 'Status', align: 'center', width: '120px' },
]

const pagination: DataTablePaginationMeta = { page: 1, perPage: rows.length, total: rows.length, from: 1, to: rows.length, hasMore: false }

const sortedRows = computed(() => {
  const direction = sort.value.direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => String(left[sort.value.key] ?? '').localeCompare(String(right[sort.value.key] ?? '')) * direction)
})

function badgeClass(status: EmploymentRow['status']) {
  if (status === 'Permanent') return 'erp-badge--success'
  if (status === 'Contract') return 'erp-badge--info'
  return 'erp-badge--warn'
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Employments</h1>
        <p class="erp-muted">Status kerja, tipe karyawan, tanggal masuk, dan kontrak.</p>
      </div>
      <button v-if="can('sdm.employments.create')" class="erp-btn erp-btn--primary" type="button">Tambah Employment</button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">Riwayat Employment</div>
      <div class="erp-card__body">
        <DataTable :columns="columns" :rows="sortedRows" :sort="sort" :pagination="pagination" row-key="id" @sort="sort = $event">
          <template #cell-noInduk="{ value }"><span>{{ formatNoInduk(String(value)) }}</span></template>
          <template #cell-joinDate="{ value }"><span>{{ formatDate(String(value)) }}</span></template>
          <template #cell-contractEnd="{ value }"><span>{{ value === '-' ? '-' : formatDate(String(value)) }}</span></template>
          <template #cell-status="{ row }"><span class="erp-badge" :class="badgeClass(row.status)">{{ row.status }}</span></template>
          <template #actions="{ row }"><button class="erp-btn erp-btn--ghost" type="button" @click="selected = row">View</button></template>
        </DataTable>
      </div>
    </section>

    <div v-if="selected" class="erp-modal" role="dialog" aria-modal="true">
      <div class="erp-modal__panel">
        <div class="erp-modal__header"><h2 class="erp-modal__title">Detail Employment</h2><button class="erp-modal__close" type="button" @click="selected = null">×</button></div>
        <div class="erp-modal__body"><pre class="erp-code">{{ selected }}</pre></div>
        <div class="erp-modal__footer"><button class="erp-btn" type="button" @click="selected = null">Tutup</button></div>
      </div>
    </div>
  </div>
</template>
