<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { useFormDialog } from '~/composables/useFormDialog'
import { useColumnVisibility } from '~/composables/useColumnVisibility'
import { useFilter } from '~/composables/useFilter'
import { formatNoInduk } from '~/utils/format'
import PersonFormDialog from '~/components/forms/PersonFormDialog.vue'

definePageMeta({ permission: 'sdm.persons.view' })

const { can } = usePermission()
const { columnFilters, setFilter, getFilter } = useFilter()

// --- Column helper + definitions ---
interface PersonRow {
  person_id: string
  nama: string
  jenkel?: string | null | undefined
  agama?: string | null | undefined
  no_hp?: string | null | undefined
  email?: string | null | undefined
  [key: string]: unknown
}

const columnHelper = createColumnHelper<PersonRow>()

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
    cell: (info) => info.getValue() || '-',
    enableSorting: true,
  }),
  columnHelper.accessor('jenkel' as any, {
    id: 'jenkel',
    header: 'JK',
    cell: (info) => info.getValue() || '-',
    enableSorting: false,
    meta: { align: 'center', width: '50px' },
    size: 50,
  }),
  columnHelper.accessor('agama' as any, {
    id: 'agama',
    header: 'Agama',
    cell: (info) => info.getValue() || '-',
    enableSorting: false,
    meta: { width: '100px' },
    size: 100,
  }),
  columnHelper.accessor('no_hp' as any, {
    id: 'no_hp',
    header: 'No. HP',
    cell: (info) => info.getValue() || '-',
    enableSorting: false,
    meta: { width: '130px' },
    size: 130,
  }),
])

// --- DataTable ---
const { table, loading, error, refresh, totalCount, pageCount, page, search } = useDataTable<PersonRow>(
  '/sdm/persons',
  columns.value,
  20,
  columnFilters as any,
)

// --- Column Visibility (FE07-07) ---
const { visibility: columnVisibility } = useColumnVisibility('sdm-persons', [
  'person_id',
  'nama',
  'jenkel',
  'agama',
  'no_hp',
])

// Sync visibility to table
watch(columnVisibility, (vis) => {
  table.setColumnVisibility(vis)
}, { immediate: true })

const selected = ref<PersonRow | null>(null)

// --- Form Dialog (FE07-04) ---
const formDialog = useFormDialog<PersonRow>({
  async onSubmit(data, mode) {
    const endpoint = mode === 'create' ? '/sdm/persons' : `/sdm/persons/${data.person_id}`
    const method = mode === 'create' ? 'POST' : 'PUT'
    
    await useApi(endpoint, {
      method,
      body: data,
    })
    
    await refresh()
  },
  async onDelete(item) {
    await useApi(`/sdm/persons/${item.person_id}`, {
      method: 'DELETE',
    })
    
    await refresh()
  },
})

function handleCreate() {
  formDialog.open()
}

function handleEdit(row: any) {
  formDialog.edit(row.original as PersonRow)
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Persons</h1>
        <p class="erp-muted">Master biodata karyawan. Server-side pagination via TanStack Table.</p>
      </div>
      <button v-if="can('sdm.persons.create')" class="erp-btn erp-btn--primary" type="button" @click="handleCreate">Tambah Person</button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        <span>Daftar Person ({{ totalCount }})</span>
        <div class="flex items-center gap-2">
          <!-- Jenkel filter (FE06-05) -->
          <select
            :value="getFilter('jenkel') as string ?? ''"
            class="erp-input erp-input--sm"
            style="width:110px"
            @change="setFilter('jenkel', ($event.target as HTMLSelectElement).value || undefined)"
          >
            <option value="">Semua JK</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </select>
          <input
            v-model="search"
            class="erp-input erp-input--sm"
            type="search"
            placeholder="Cari nama..."
            style="width: 200px"
          />
        </div>
      </div>
      <div class="erp-card__body">
        <DataTable :table="table" :loading="loading" :error="error" row-key="person_id" @retry="refresh">
          <template #actions="{ row }">
            <button class="erp-btn erp-btn--ghost erp-btn--sm" type="button" @click="selected = row.original">Detail</button>
            <button v-if="can('sdm.persons.update')" class="erp-btn erp-btn--ghost erp-btn--sm" type="button" @click="handleEdit(row)">Edit</button>
          </template>
        </DataTable>
        <TablePagination
          :page="page"
          :page-count="pageCount"
          :total-count="totalCount"
          :loading="loading"
          @page-change="table.setPageIndex($event)"
        />
      </div>
    </section>

    <!-- Form Dialog (FE07-04) -->
    <PersonFormDialog
      :open="formDialog.isOpen.value"
      :mode="formDialog.mode.value"
      :initial-data="(formDialog.currentItem.value as any)"
      :submitting="formDialog.submitting.value"
      @close="formDialog.close()"
      @submit="(data: any) => formDialog.submit(data)"
      @delete="(personId: string) => formDialog.deleteItem({ person_id: personId } as any)"
    />

    <div v-if="selected" class="erp-modal" role="dialog" aria-modal="true" @click.self="selected = null">
      <div class="erp-modal__panel">
        <div class="erp-modal__header">
          <h2 class="erp-modal__title">Detail Person</h2>
          <button class="erp-modal__close" type="button" @click="selected = null">×</button>
        </div>
        <div class="erp-modal__body">
          <dl class="erp-detail-grid">
            <div><dt>No Induk</dt><dd>{{ formatNoInduk(selected.person_id) }}</dd></div>
            <div><dt>Nama</dt><dd>{{ selected.nama }}</dd></div>
            <div><dt>JK</dt><dd>{{ selected.jenkel === 'L' ? 'Laki-laki' : selected.jenkel === 'P' ? 'Perempuan' : '-' }}</dd></div>
            <div><dt>Agama</dt><dd>{{ selected.agama || '-' }}</dd></div>
            <div><dt>No. HP</dt><dd>{{ selected.no_hp || '-' }}</dd></div>
            <div><dt>Email</dt><dd>{{ selected.email || '-' }}</dd></div>
          </dl>
        </div>
        <div class="erp-modal__footer"><button class="erp-btn" type="button" @click="selected = null">Tutup</button></div>
      </div>
    </div>
  </div>
</template>
