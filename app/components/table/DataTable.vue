<script setup lang="ts" generic="TData extends Record<string, unknown> = Record<string, unknown>">
import { FlexRender, type Table as TanStackTable } from '@tanstack/vue-table'

const props = withDefaults(defineProps<{
  table: TanStackTable<TData>
  loading?: boolean
  error?: string | null
  emptyText?: string
  rowKey?: string
}>(), {
  loading: false,
  error: null,
  emptyText: 'Tidak ada data',
  rowKey: 'id',
})

const emit = defineEmits<{
  retry: []
}>()

const headerGroups = computed(() => props.table.getHeaderGroups())
const rowModel = computed(() => props.table.getRowModel())

function resolveId(row: TData, index: number): string | number {
  const val = (row as any)[props.rowKey]
  return val != null ? String(val) : index
}
</script>

<template>
  <section class="data-table" aria-live="polite">
    <div v-if="error" class="data-table__state">
      <ErrorState :message="error" @retry="emit('retry')" />
    </div>

    <div v-else class="data-table__viewport">
      <table class="data-table__table">
        <thead>
          <tr v-for="headerGroup in headerGroups" :key="headerGroup.id">
            <th
              v-for="header in headerGroup.headers"
              :key="header.id"
              :class="[
                'data-table__head-cell',
                (header.column.columnDef.meta as any)?.align === 'right'
                  ? 'data-table__cell--right'
                  : (header.column.columnDef.meta as any)?.align === 'center'
                  ? 'data-table__cell--center'
                  : '',
                header.column.getCanSort() ? 'data-table__head-cell--sortable' : '',
              ]"
              :style="{ width: header.getSize() !== 150 ? `${header.getSize()}px` : undefined }"
              scope="col"
            >
              <button
                v-if="header.column.getCanSort()"
                type="button"
                class="data-table__sort"
                :aria-label="`Urutkan ${header.column.columnDef.header}`"
                @click="header.column.toggleSorting()"
              >
                <FlexRender :render="header.column.columnDef.header" :props="header.getContext()" />
                <span class="data-table__sort-icon" aria-hidden="true">
                  {{ header.column.getIsSorted() === 'asc' ? ' ▲' : header.column.getIsSorted() === 'desc' ? ' ▼' : ' ↕' }}
                </span>
              </button>
              <FlexRender
                v-else
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </th>
            <th v-if="$slots.actions" class="data-table__head-cell data-table__cell--right" scope="col">
              Aksi
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td :colspan="table.getAllLeafColumns().length + ($slots.actions ? 1 : 0)" class="data-table__state-cell">
              <LoadingState title="Memuat tabel" description="Data sedang dimuat." :rows="3" />
            </td>
          </tr>

          <tr v-else-if="rowModel.rows.length === 0">
            <td :colspan="table.getAllLeafColumns().length + ($slots.actions ? 1 : 0)" class="data-table__state-cell">
              <EmptyState :title="emptyText" description="Sesuaikan filter atau tambah data baru bila diperlukan." />
            </td>
          </tr>

          <tr
            v-for="(row, rowIndex) in rowModel.rows"
            v-else
            :key="resolveId(row.original, rowIndex)"
            class="data-table__row"
          >
            <td
              v-for="cell in row.getVisibleCells()"
              :key="cell.id"
              :class="[
                'data-table__cell',
                (cell.column.columnDef.meta as any)?.align === 'right'
                  ? 'data-table__cell--right'
                  : (cell.column.columnDef.meta as any)?.align === 'center'
                  ? 'data-table__cell--center'
                  : '',
              ]"
            >
              <slot
                :name="`cell-${cell.column.id}`"
                :row="row.original"
                :cell="cell"
                :value="cell.getValue()"
                :index="rowIndex"
              >
                <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
              </slot>
            </td>
            <td v-if="$slots.actions" class="data-table__cell data-table__cell--right data-table__actions">
              <slot name="actions" :row="row.original" :index="rowIndex" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.data-table {
  border: var(--border-w) solid var(--c-border);
  border-radius: var(--radius);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  color: var(--c-text);
  overflow: hidden;
}
.data-table__viewport { width: 100%; overflow-x: auto; }
.data-table__table { width: 100%; min-width: 640px; border-collapse: collapse; font-size: var(--fs-sm); line-height: var(--lh-tight); }
.data-table__head-cell {
  position: sticky; top: 0; z-index: 1; height: var(--row-h);
  padding: var(--sp-1) var(--sp-2);
  border-bottom: var(--border-w) solid var(--c-border-strong);
  background: var(--c-surface); color: var(--c-text);
  font-weight: var(--fw-medium); text-align: left; white-space: nowrap;
}
.data-table__head-cell--sortable { padding: 0; }
.data-table__sort {
  width: 100%; height: var(--row-h); display: inline-flex; align-items: center;
  justify-content: inherit; gap: var(--sp-1); padding: var(--sp-1) var(--sp-2);
  border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer;
}
.data-table__sort:hover { background: var(--c-row-hover); }
.data-table__sort-icon { color: var(--c-text-muted); font-size: var(--fs-xs); }
.data-table__row { height: var(--row-h); }
.data-table__row:nth-child(even) { background: var(--c-row-stripe); }
.data-table__row:hover { background: var(--c-row-hover); }
.data-table__cell {
  max-width: 280px; padding: var(--sp-1) var(--sp-2);
  border-bottom: var(--border-w) solid var(--c-border); vertical-align: middle;
}
.data-table__cell--left { text-align: left; }
.data-table__cell--center { text-align: center; }
.data-table__cell--right { text-align: right; }
.data-table__actions { width: 1%; white-space: nowrap; }
.data-table__state, .data-table__state-cell { padding: var(--sp-3); }
</style>
