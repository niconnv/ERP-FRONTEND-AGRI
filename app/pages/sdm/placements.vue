<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { formatNoInduk, formatDate } from '~/utils/format'

definePageMeta({ permission: 'sdm.placements.view' })

const { can } = usePermission()

// --- Column helper + definitions ---
interface PlacementRow {
  placement_id: string
  karyawan_id: string
  person_id: string
  nama: string
  unit_kerja?: string | null
  divisi?: string | null
  departemen?: string | null
  tanggal_efektif?: string | null
  [key: string]: unknown
}

const columnHelper = createColumnHelper<PlacementRow>()

const columns = computed(() => [
  columnHelper.accessor('person_id', {
    header: 'No Induk',
    cell: (info) => formatNoInduk(info.getValue()),
    enableSorting: true,
    meta: { width: '120px' },
    size: 120,
  }),
  columnHelper.accessor('nama', {
    header: 'Nama',
    enableSorting: true,
  }),
  columnHelper.accessor('unit_kerja', {
    header: 'Unit',
    cell: (info) => info.getValue() || '-',
    enableSorting: true,
    meta: { width: '90px' },
    size: 90,
  }),
  columnHelper.accessor('divisi', {
    header: 'Divisi',
    cell: (info) => info.getValue() || '-',
    meta: { width: '110px' },
    size: 110,
  }),
  columnHelper.accessor('departemen', {
    header: 'Departemen',
    cell: (info) => info.getValue() || '-',
    meta: { width: '130px' },
    size: 130,
  }),
  columnHelper.accessor('tanggal_efektif', {
    header: 'Efektif',
    cell: (info) => {
      const val = info.getValue()
      return val ? formatDate(val) : '-'
    },
    enableSorting: true,
    meta: { width: '120px' },
    size: 120,
  }),
])

// --- DataTable ---
const { table, loading, error, refresh, totalCount, pageCount, page, search } = useDataTable<PlacementRow>(
  '/sdm/placements',
  columns.value,
  20,
)

const selected = ref<PlacementRow | null>(null)
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Placements</h1>
        <p class="erp-muted">Snapshot penempatan untuk org-scope, payroll, dan laporan historis.</p>
      </div>
      <button v-if="can('sdm.placements.create')" class="erp-btn erp-btn--primary" type="button">
        Tambah Placement
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">Penempatan Aktif</div>
      <div class="erp-card__body">
        <DataTable :table="table">
          <template #actions="{ row }">
            <button class="erp-btn erp-btn--ghost" type="button" @click="selected = row.original">
              View
            </button>
          </template>
        </DataTable>

        <TablePagination
          :page="page"
          :page-count="pageCount"
          :total-count="totalCount"
          :loading="loading"
          @page-change="page = $event"
        />
      </div>
    </section>

    <div v-if="selected" class="erp-modal" role="dialog" aria-modal="true">
      <div class="erp-modal__panel">
        <div class="erp-modal__header">
          <h2 class="erp-modal__title">Detail Placement</h2>
          <button class="erp-modal__close" type="button" @click="selected = null">×</button>
        </div>
        <div class="erp-modal__body">
          <pre class="erp-code">{{ selected }}</pre>
        </div>
        <div class="erp-modal__footer">
          <button class="erp-btn" type="button" @click="selected = null">Tutup</button>
        </div>
      </div>
    </div>
  </div>
</template>
