<script setup lang="ts">
import { createColumnHelper } from '@tanstack/vue-table'
import { useDataTable } from '~/composables/useDataTable'
import { formatNoInduk } from '~/utils/format'

definePageMeta({ permission: 'sdm.persons.view' })

const { can } = usePermission()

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
)

const selected = ref<PersonRow | null>(null)
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Persons</h1>
        <p class="erp-muted">Master biodata karyawan. Server-side pagination via TanStack Table.</p>
      </div>
      <button v-if="can('sdm.persons.create')" class="erp-btn erp-btn--primary" type="button">Tambah Person</button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">
        <span>Daftar Person ({{ totalCount }})</span>
        <input
          v-model="search"
          class="erp-input erp-input--sm"
          type="search"
          placeholder="Cari nama..."
          style="width: 200px"
        />
      </div>
      <div class="erp-card__body">
        <DataTable :table="table" :loading="loading" :error="error" row-key="person_id" @retry="refresh">
          <template #actions="{ row }">
            <button class="erp-btn erp-btn--ghost erp-btn--sm" type="button" @click="selected = row">Detail</button>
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
