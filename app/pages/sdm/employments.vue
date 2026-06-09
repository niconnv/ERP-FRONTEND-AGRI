<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { useFormDialog } from '~/composables/useFormDialog'
import { useColumnVisibility } from '~/composables/useColumnVisibility'
import { useFilter } from '~/composables/useFilter'
import { formatNoInduk, formatDate } from '~/utils/format'
import EmploymentFormDialog from '~/components/forms/EmploymentFormDialog.vue'

definePageMeta({ permission: 'sdm.employments.view' })

const { can } = usePermission()
const { columnFilters, setFilter, getFilter } = useFilter()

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
  columnFilters as any,
)

// --- Column Visibility (FE07-07) ---
const { visibility: columnVisibility } = useColumnVisibility('sdm-employments', [
  'person_id',
  'nama',
  'tipe_karyawan',
  'tanggal_masuk',
  'tanggal_akhir_kontrak',
  'status_kerja',
])

watch(columnVisibility, (vis) => {
  table.setColumnVisibility(vis)
}, { immediate: true })

const selected = ref<EmploymentRow | null>(null)

// --- Form Dialog (FE07-05) ---
type EmploymentDialogMode = 'create' | 'terminate' | 'rehire'

const formDialog = useFormDialog<EmploymentRow>({
  async onSubmit(data, mode) {
    const dialogMode = mode as EmploymentDialogMode
    
    if (dialogMode === 'create') {
      await useApi('/sdm/employments', {
        method: 'POST',
        body: data,
      })
    } else if (dialogMode === 'terminate') {
      await useApi(`/sdm/employments/${data.karyawan_id}/terminate`, {
        method: 'POST',
        body: { alasan_berhenti: data.alasan_berhenti },
      })
    } else if (dialogMode === 'rehire') {
      await useApi('/sdm/employments/rehire', {
        method: 'POST',
        body: data,
      })
    }
    
    await refresh()
  },
})

function handleCreate() {
  formDialog.open()
}

function handleTerminate(row: any) {
  (formDialog as any).mode.value = 'terminate'
  formDialog.edit(row.original)
}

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
      <button v-if="can('sdm.employments.create')" class="erp-btn erp-btn--primary" type="button" @click="handleCreate">
        Tambah Employment
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        Riwayat Employment
        <select
          :value="getFilter('status_kerja') as string ?? ''"
          class="erp-input erp-input--sm"
          style="width:140px"
          @change="setFilter('status_kerja', ($event.target as HTMLSelectElement).value || undefined)"
        >
          <option value="">Semua Status</option>
          <option value="AKTIF">Permanent</option>
          <option value="KONTRAK">Contract</option>
          <option value="PROBATION">Probation</option>
        </select>
      </div>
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
            <button v-if="can('sdm.employments.terminate') && row.original.status_kerja === 'AKTIF'" class="erp-btn erp-btn--ghost erp-btn--sm" type="button" @click="handleTerminate(row)">
              Terminate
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

    <!-- Form Dialog (FE07-05) -->
    <EmploymentFormDialog
      :open="formDialog.isOpen.value"
      :mode="(formDialog.mode.value as any)"
      :initial-data="(formDialog.currentItem.value as any)"
      :submitting="formDialog.submitting.value"
      @close="formDialog.close()"
      @submit="(data: any) => formDialog.submit(data)"
    />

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
