<script setup lang="ts">
import type { DataTableColumn, DataTablePaginationMeta, DataTableSortState } from '~/components/table/data-table.types'

interface PersonRow extends Record<string, unknown> {
  id: string
  noInduk: string
  name: string
  org: string
  position: string
  status: 'Aktif' | 'Kontrak' | 'Nonaktif'
}

definePageMeta({ permission: 'sdm.persons.view' })

const { can } = usePermission()
const sort = ref<DataTableSortState>({ key: 'noInduk', direction: 'asc' })
const selected = ref<PersonRow | null>(null)

const rows: PersonRow[] = [
  { id: 'p-001', noInduk: 'sdm0001', name: 'Andi Saputra', org: 'EST-AFD01', position: 'Mandor Panen', status: 'Aktif' },
  { id: 'p-002', noInduk: 'sdm0002', name: 'Maya Lestari', org: 'PKS-LAB', position: 'Analis Lab', status: 'Kontrak' },
  { id: 'p-003', noInduk: 'sdm0003', name: 'Budi Santoso', org: 'HO-HR', position: 'Admin HR', status: 'Aktif' },
]

const columns: DataTableColumn<PersonRow>[] = [
  { key: 'noInduk', label: 'No Induk', sortable: true, width: '120px' },
  { key: 'name', label: 'Nama', sortable: true },
  { key: 'org', label: 'Org', sortable: true, width: '120px' },
  { key: 'position', label: 'Jabatan', width: '160px' },
  { key: 'status', label: 'Status', align: 'center', width: '110px' },
]

const pagination: DataTablePaginationMeta = { page: 1, perPage: rows.length, total: rows.length, from: 1, to: rows.length, hasMore: false }

const sortedRows = computed(() => {
  const direction = sort.value.direction === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => String(left[sort.value.key] ?? '').localeCompare(String(right[sort.value.key] ?? '')) * direction)
})

function badgeClass(status: PersonRow['status']) {
  if (status === 'Aktif') return 'erp-badge--success'
  if (status === 'Kontrak') return 'erp-badge--info'
  return 'erp-badge--warn'
}
</script>

<template>
  <div class="erp-grid">
    <header class="flex items-center justify-between gap-3">
      <div>
        <h1 class="erp-page-title">SDM · Persons</h1>
        <p class="erp-muted">Registry biodata karyawan. Data seed UI sampai endpoint list final tersedia.</p>
      </div>
      <button v-if="can('sdm.persons.create')" class="erp-btn erp-btn--primary" type="button">Tambah Person</button>
    </header>

    <section class="erp-card">
      <div class="erp-card__header">Daftar Person</div>
      <div class="erp-card__body">
        <DataTable :columns="columns" :rows="sortedRows" :sort="sort" :pagination="pagination" row-key="id" @sort="sort = $event">
          <template #cell-noInduk="{ value }"><span>{{ formatNoInduk(String(value)) }}</span></template>
          <template #cell-status="{ row }"><span class="erp-badge" :class="badgeClass(row.status)">{{ row.status }}</span></template>
          <template #actions="{ row }"><button class="erp-btn erp-btn--ghost" type="button" @click="selected = row">View</button></template>
        </DataTable>
      </div>
    </section>

    <div v-if="selected" class="erp-modal" role="dialog" aria-modal="true">
      <div class="erp-modal__panel">
        <div class="erp-modal__header">
          <h2 class="erp-modal__title">Detail Person</h2>
          <button class="erp-modal__close" type="button" @click="selected = null">×</button>
        </div>
        <div class="erp-modal__body">
          <dl class="erp-detail-grid">
            <div><dt>No Induk</dt><dd>{{ formatNoInduk(selected.noInduk) }}</dd></div>
            <div><dt>Nama</dt><dd>{{ selected.name }}</dd></div>
            <div><dt>Org</dt><dd>{{ selected.org }}</dd></div>
            <div><dt>Jabatan</dt><dd>{{ selected.position }}</dd></div>
          </dl>
        </div>
        <div class="erp-modal__footer"><button class="erp-btn" type="button" @click="selected = null">Tutup</button></div>
      </div>
    </div>
  </div>
</template>
