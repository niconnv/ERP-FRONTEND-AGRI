<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { formatNoInduk, formatDate } from '~/utils/format'

definePageMeta({ permission: 'sdm.employments.view' })

const { can } = usePermission()

// --- Column helper + definitions ---
interface EmploymentRow {
  karyawan_id: string
  person_id: string
  nama: string
  tipe_karyawan?: string | null
  tanggal_masuk?: string | null
  tanggal_akhir_kontrak?: string | null
  status_kerja?: string | null
  [key: string]: unknown
}

const columnHelper = createColumnHelper<EmploymentRow>()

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
  columnHelper.accessor('tipe_karyawan', {
    header: 'Tipe',
    cell: (info) => info.getValue() || '-',
    meta: { width: '100px' },
    size: 100,
  }),
  columnHelper.accessor('tanggal_masuk', {
    header: 'Masuk',
    cell: (info) => {
      const val = info.getValue()
      return val ? formatDate(val) : '-'
    },
    enableSorting: true,
    meta: { width: '120px' },
    size: 120,
  }),
  columnHelper.accessor('tanggal_akhir_kontrak', {
    header: 'Akhir Kontrak',
    cell: (info) => {
      const val = info.getValue()
      return val ? formatDate(val) : '-'
    },
    meta: { width: '130px' },
    size: 130,
  }),
  columnHelper.accessor('status_kerja', {
    header: 'Status',
    cell: (info) => info.getValue() || '-',
    meta: { width: '120px', align: 'center' },
    size: 120,
  }),
])

// --- DataTable ---
const { table, loading, error, refresh, totalCount, pageCount, page, search } = useDataTable<EmploymentRow>(
  '/sdm/employments',
  columns.value,
  20,
)

const selected = ref<EmploymentRow | null>(null)

function badgeClass(status: string | null | undefined) {
  if (status === 'AKTIF') return 'erp-badge--success'
  if (status === 'KONTRAK') return 'erp-badge--info'
  if (status === 'PROBATION') return 'erp-badge--warn'
  return 'erp-badge'
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Employments</h1>
        <p class="erp-muted">Status kerja, tipe karyawan, tanggal masuk, dan kontrak.</p>
      </div>
      <button v-if="can('sdm.employments.create')" class="erp-btn erp-btn--primary" type="button">
        Tambah Employment
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">Riwayat Employment</div>
      <div class="erp-card__body">
        <DataTable :table="table">
          <template #cell-status_kerja="{ row }">
            <span class="erp-badge" :class="badgeClass(row.original.status_kerja)">
              {{ row.original.status_kerja || '-' }}
            </span>
          </template>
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
          <h2 class="erp-modal__title">Detail Employment</h2>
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
