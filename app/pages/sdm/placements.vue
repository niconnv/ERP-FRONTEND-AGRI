<script setup lang="ts">
import type { DataTableColumn, DataTablePaginationMeta, DataTableSortState } from '~/components/table/data-table.types'

interface PlacementRow extends Record<string, unknown> {
  id: string
  noInduk: string
  name: string
  unit: string
  division: string
  department: string
  effectiveDate: string
}

definePageMeta({ permission: 'sdm.placements.view' })

const sort = ref<DataTableSortState>({ key: 'unit', direction: 'asc' })
const selected = ref<PlacementRow | null>(null)

const rows: PlacementRow[] = [
  { id: 'pl-001', noInduk: 'sdm0001', name: 'Andi Saputra', unit: 'EST', division: 'AFD-01', department: 'PANEN', effectiveDate: '2026-01-01' },
  { id: 'pl-002', noInduk: 'sdm0002', name: 'Maya Lestari', unit: 'PKS', division: 'LAB', department: 'QC', effectiveDate: '2026-02-01' },
  { id: 'pl-003', noInduk: 'sdm0003', name: 'Budi Santoso', unit: 'HO', division: 'HR', department: 'ADMIN', effectiveDate: '2025-11-01' },
]

const columns: DataTableColumn<PlacementRow>[] = [
  { key: 'noInduk', label: 'No Induk', sortable: true, width: '120px' },
  { key: 'name', label: 'Nama', sortable: true },
  { key: 'unit', label: 'Unit', sortable: true, width: '90px' },
  { key: 'division', label: 'Divisi', width: '110px' },
  { key: 'department', label: 'Departemen', width: '130px' },
  { key: 'effectiveDate', label: 'Efektif', sortable: true, width: '120px' },
]

const pagination: DataTablePaginationMeta = { page: 1, perPage: rows.length, total: rows.length, from: 1, to: rows.length, hasMore: false }

const sortedRows = computed(() => {
  const direction = sort.value.direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => String(left[sort.value.key] ?? '').localeCompare(String(right[sort.value.key] ?? '')) * direction)
})
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Placements</h1>
        <p class="erp-muted">Snapshot penempatan untuk org-scope, payroll, dan laporan historis.</p>
      </div>
      <button class="erp-btn erp-btn--primary" type="button">Tambah Placement</button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">Penempatan Aktif</div>
      <div class="erp-card__body">
        <DataTable :columns="columns" :rows="sortedRows" :sort="sort" :pagination="pagination" row-key="id" @sort="sort = $event">
          <template #cell-noInduk="{ value }"><span>{{ formatNoInduk(String(value)) }}</span></template>
          <template #cell-effectiveDate="{ value }"><span>{{ formatDate(String(value)) }}</span></template>
          <template #actions="{ row }"><button class="erp-btn erp-btn--ghost" type="button" @click="selected = row">View</button></template>
        </DataTable>
      </div>
    </section>

    <div v-if="selected" class="erp-modal" role="dialog" aria-modal="true">
      <div class="erp-modal__panel">
        <div class="erp-modal__header"><h2 class="erp-modal__title">Detail Placement</h2><button class="erp-modal__close" type="button" @click="selected = null">×</button></div>
        <div class="erp-modal__body"><pre class="erp-code">{{ selected }}</pre></div>
        <div class="erp-modal__footer"><button class="erp-btn" type="button" @click="selected = null">Tutup</button></div>
      </div>
    </div>
  </div>
</template>
