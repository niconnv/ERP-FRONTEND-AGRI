<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { useFormDialog } from '~/composables/useFormDialog'
import { useColumnVisibility } from '~/composables/useColumnVisibility'
import { useFilter } from '~/composables/useFilter'
import { formatNoInduk, formatDate } from '~/utils/format'
import PlacementFormDialog from '~/components/forms/PlacementFormDialog.vue'

definePageMeta({ permission: 'sdm.placements.view' })

const { can } = usePermission()
const { columnFilters, setFilter, getFilter } = useFilter()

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
  columnFilters as any,
)

// --- Column Visibility (FE07-07) ---
const { visibility: columnVisibility } = useColumnVisibility('sdm-placements', [
  'person_id',
  'nama',
  'unit_kerja',
  'divisi',
  'departemen',
  'tanggal_efektif',
])

watch(columnVisibility, (vis) => {
  table.setColumnVisibility(vis)
}, { immediate: true })

const selected = ref<PlacementRow | null>(null)

// --- Form Dialog (FE07-06) ---
type PlacementDialogMode = 'create' | 'transfer'

const formDialog = useFormDialog<PlacementRow>({
  async onSubmit(data, mode) {
    const dialogMode = mode as PlacementDialogMode
    
    if (dialogMode === 'create') {
      await useApi('/sdm/placements', {
        method: 'POST',
        body: data,
      })
    } else if (dialogMode === 'transfer') {
      await useApi('/sdm/placements/transfer', {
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

function handleTransfer(row: any) {
  (formDialog as any).mode.value = 'transfer'
  formDialog.edit(row.original)
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Placements</h1>
        <p class="erp-muted">Snapshot penempatan untuk org-scope, payroll, dan laporan historis.</p>
      </div>
      <button v-if="can('sdm.placements.create')" class="erp-btn erp-btn--primary" type="button" @click="handleCreate">
        Tambah Placement
      </button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        Penempatan Aktif
        <input
          :value="getFilter('unit_kerja') as string ?? ''"
          class="erp-input erp-input--sm"
          type="search"
          placeholder="Filter unit..."
          style="width:150px"
          @input="setFilter('unit_kerja', ($event.target as HTMLInputElement).value || undefined)"
        />
      </div>
      <div class="erp-card__body">
        <DataTable :table="table">
          <template #actions="{ row }">
            <button class="erp-btn erp-btn--ghost" type="button" @click="selected = row.original">
              View
            </button>
            <button v-if="can('sdm.placements.transfer')" class="erp-btn erp-btn--ghost erp-btn--sm" type="button" @click="handleTransfer(row)">
              Transfer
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

    <!-- Form Dialog (FE07-06) -->
    <PlacementFormDialog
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
