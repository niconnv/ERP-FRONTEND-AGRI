import {
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  type ColumnFiltersState,
} from '@tanstack/vue-table'

// FE06-05 — per-column filter state + faceted values for search/range UI.
// Consumer calls setFilter(colId, value) which triggers useDataTable refresh.
// Pass filter state + setFilter to DataTable column header slot.

export function useFilter() {
  const columnFilters = ref<ColumnFiltersState>([])

  function setFilter(columnId: string, value: unknown) {
    const idx = columnFilters.value.findIndex((f) => f.id === columnId)
    if (value === undefined || value === null || value === '') {
      if (idx !== -1) columnFilters.value.splice(idx, 1)
    } else if (idx !== -1) {
      columnFilters.value[idx] = { id: columnId, value }
    } else {
      columnFilters.value.push({ id: columnId, value })
    }
  }

  function getFilter(columnId: string): unknown {
    return columnFilters.value.find((f) => f.id === columnId)?.value
  }

  function clearFilters() {
    columnFilters.value = []
  }

  return { columnFilters, setFilter, getFilter, clearFilters }
}
