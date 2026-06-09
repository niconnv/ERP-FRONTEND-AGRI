<script setup lang="ts" generic="TRow extends Record<string, unknown> = Record<string, unknown>">
import type {
  DataTableColumn,
  DataTablePaginationMeta,
  DataTableSortState,
} from './data-table.types'

const props = withDefaults(defineProps<{
  columns: DataTableColumn<TRow>[]
  rows: TRow[]
  loading?: boolean
  error?: string | null
  emptyText?: string
  sort?: DataTableSortState | null
  pagination?: DataTablePaginationMeta | null
  rowKey?: keyof TRow | string
}>(), {
  loading: false,
  error: null,
  emptyText: 'Tidak ada data',
  sort: null,
  pagination: null,
  rowKey: 'id',
})

const emit = defineEmits<{
  sort: [state: DataTableSortState]
  retry: []
  pageChange: [page: number]
}>()

function cellValue(row: TRow, key: string) {
  return row[key]
}

function resolveRowKey(row: TRow, index: number) {
  const value = row[String(props.rowKey)]
  return typeof value === 'string' || typeof value === 'number' ? value : index
}

function sortDirection(column: DataTableColumn<TRow>) {
  return props.sort?.key === String(column.key) ? props.sort.direction : null
}

function sortLabel(column: DataTableColumn<TRow>) {
  const direction = sortDirection(column)
  if (!direction) return 'Urutkan'
  return direction === 'asc' ? 'Naik' : 'Turun'
}

function nextSort(column: DataTableColumn<TRow>) {
  if (!column.sortable) return
  const key = String(column.key)
  const current = props.sort?.key === key ? props.sort.direction : null
  emit('sort', { key, direction: current === 'asc' ? 'desc' : 'asc' })
}

function pageSummary() {
  const meta = props.pagination
  if (!meta) return null
  const from = meta.from ?? 0
  const to = meta.to ?? props.rows.length
  const total = meta.total ?? null
  return total === null ? `${from}-${to}` : `${from}-${to} dari ${total}`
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
          <tr>
            <th
              v-for="column in columns"
              :key="String(column.key)"
              :class="[
                'data-table__head-cell',
                `data-table__cell--${column.align ?? 'left'}`,
                column.sortable ? 'data-table__head-cell--sortable' : '',
                column.class,
              ]"
              :style="column.width ? { width: column.width } : undefined"
              scope="col"
            >
              <button
                v-if="column.sortable"
                type="button"
                class="data-table__sort"
                :aria-label="`${column.label}: ${sortLabel(column)}`"
                @click="nextSort(column)"
              >
                <span>{{ column.label }}</span>
                <span class="data-table__sort-icon" aria-hidden="true">
                  {{ sortDirection(column) === 'asc' ? '▲' : sortDirection(column) === 'desc' ? '▼' : '↕' }}
                </span>
              </button>
              <span v-else>{{ column.label }}</span>
            </th>
            <th v-if="$slots.actions" class="data-table__head-cell data-table__cell--right" scope="col">
              Aksi
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="data-table__state-cell">
              <LoadingState title="Memuat tabel" description="Data sedang dimuat." :rows="3" />
            </td>
          </tr>

          <tr v-else-if="rows.length === 0">
            <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="data-table__state-cell">
              <EmptyState :title="emptyText" description="Sesuaikan filter atau tambah data baru bila diperlukan." />
            </td>
          </tr>

          <tr
            v-for="(row, rowIndex) in rows"
            v-else
            :key="resolveRowKey(row, rowIndex)"
            class="data-table__row"
          >
            <td
              v-for="column in columns"
              :key="String(column.key)"
              :class="[
                'data-table__cell',
                `data-table__cell--${column.align ?? 'left'}`,
                column.class,
              ]"
            >
              <slot
                :name="`cell-${String(column.key)}`"
                :row="row"
                :column="column"
                :value="cellValue(row, String(column.key))"
                :index="rowIndex"
              >
                <span class="erp-truncate" :title="String(cellValue(row, String(column.key)) ?? '')">
                  {{ cellValue(row, String(column.key)) ?? '-' }}
                </span>
              </slot>
            </td>
            <td v-if="$slots.actions" class="data-table__cell data-table__cell--right data-table__actions">
              <slot name="actions" :row="row" :index="rowIndex" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <footer v-if="pagination" class="data-table__footer">
      <span class="data-table__meta">{{ pageSummary() }}</span>
      <div class="data-table__pager">
        <button
          type="button"
          class="data-table__pager-btn"
          :disabled="!pagination.page || pagination.page <= 1 || loading"
          @click="emit('pageChange', (pagination.page ?? 1) - 1)"
        >
          Sebelumnya
        </button>
        <span class="data-table__page">Hal. {{ pagination.page ?? 1 }}</span>
        <button
          type="button"
          class="data-table__pager-btn"
          :disabled="pagination.hasMore === false || loading"
          @click="emit('pageChange', (pagination.page ?? 1) + 1)"
        >
          Berikutnya
        </button>
      </div>
    </footer>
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

.data-table__viewport {
  width: 100%;
  overflow-x: auto;
}

.data-table__table {
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  font-size: var(--fs-sm);
  line-height: var(--lh-tight);
}

.data-table__head-cell {
  position: sticky;
  top: 0;
  z-index: 1;
  height: var(--row-h);
  padding: var(--sp-1) var(--sp-2);
  border-bottom: var(--border-w) solid var(--c-border-strong);
  background: var(--c-surface);
  color: var(--c-text);
  font-weight: var(--fw-medium);
  text-align: left;
  white-space: nowrap;
}

.data-table__head-cell--sortable { padding: 0; }

.data-table__sort {
  width: 100%;
  height: var(--row-h);
  display: inline-flex;
  align-items: center;
  justify-content: inherit;
  gap: var(--sp-1);
  padding: var(--sp-1) var(--sp-2);
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.data-table__sort:hover { background: var(--c-row-hover); }

.data-table__sort-icon {
  color: var(--c-text-muted);
  font-size: var(--fs-xs);
}

.data-table__row { height: var(--row-h); }
.data-table__row:nth-child(even) { background: var(--c-row-stripe); }
.data-table__row:hover { background: var(--c-row-hover); }

.data-table__cell {
  max-width: 280px;
  padding: var(--sp-1) var(--sp-2);
  border-bottom: var(--border-w) solid var(--c-border);
  vertical-align: middle;
}

.data-table__cell--left { text-align: left; }
.data-table__cell--center { text-align: center; }
.data-table__cell--right { text-align: right; }

.data-table__actions {
  width: 1%;
  white-space: nowrap;
}

.data-table__state,
.data-table__state-cell {
  padding: var(--sp-3);
}

.data-table__footer {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  padding: var(--sp-2) var(--sp-3);
  border-top: var(--border-w) solid var(--c-border);
  background: var(--c-surface);
}

.data-table__meta,
.data-table__page {
  color: var(--c-text-muted);
  font-size: var(--fs-xs);
}

.data-table__pager {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}

.data-table__pager-btn {
  height: var(--input-h-sm);
  padding: 0 var(--sp-2);
  border: var(--border-w) solid var(--c-border);
  border-radius: var(--radius);
  background: var(--c-surface);
  color: var(--c-text);
  font-size: var(--fs-xs);
  cursor: pointer;
}

.data-table__pager-btn:disabled {
  cursor: not-allowed;
  opacity: .5;
}

.data-table__pager-btn:not(:disabled):hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
}
</style>
