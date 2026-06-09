import {
  useVueTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type Table as TanStackTable,
} from '@tanstack/vue-table'
import { useApi } from './useApi'

// ---------------------------------------------------------------------------
// useDataTable — TanStack Table + server-side API wiring (FE06-01)
//
// Backend contract (handler.List via httpserver.List):
//   GET {endpoint}?limit=&offset=&search=&sort=&order=&filter[col]=val
//   Response: { data: TData[], meta: { pagination: { total, limit, offset, returned, has_more } } }
//   useApi already unwraps the envelope → { data: TData[], meta: { pagination: {...} } }
// ---------------------------------------------------------------------------

interface PaginationMeta {
  limit?: number
  offset?: number
  total?: number
  returned?: number
  has_more?: boolean
}

export function useDataTable<TData extends Record<string, unknown>>(
  endpoint: string,
  columns: ColumnDef<TData, any>[],
  pageSize = 20,
  columnFilters?: Ref<ColumnFiltersState>,
) {
  // --- TanStack-managed reactive state ---
  const sorting = ref<SortingState>([])
  const page = ref(0)
  const search = ref('')

  // --- data state ---
  const rows = ref<TData[]>([])
  const totalCount = ref(0)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // --- fetch from backend ---
  async function refresh() {
    loading.value = true
    error.value = null
    try {
      const offset = page.value * pageSize
      let url = `${endpoint}?limit=${pageSize}&offset=${offset}`
      if (sorting.value.length > 0) {
        const s = sorting.value[0]!
        url += `&sort=${s.id}&order=${s.desc ? 'desc' : 'asc'}`
      }
      if (search.value) {
        url += `&search=${encodeURIComponent(search.value)}`
      }
      // Append column filters as filter[col]=val (FE06-05)
      if (columnFilters) {
        for (const f of columnFilters.value) {
          url += `&filter[${encodeURIComponent(f.id)}]=${encodeURIComponent(String(f.value))}`
        }
      }

      // useApi returns { data: TData[], meta: { pagination: {...} } }
      const response = await useApi<TData[]>(url)
      rows.value = response.data ?? []

      const pg = (response.meta as any)?.pagination as PaginationMeta | undefined
      if (pg?.total != null) totalCount.value = pg.total
    } catch (e: any) {
      error.value = e?.message ?? 'Gagal memuat data.'
    } finally {
      loading.value = false
    }
  }

  const pageCount = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize)))

  // --- TanStack table instance ---
  const table = useVueTable<TData>({
    get data() { return rows.value as TData[] },
    columns,
    state: {
      get sorting() { return sorting.value },
      get pagination() { return { pageIndex: page.value, pageSize } },
      get globalFilter() { return search.value },
    },
    onSortingChange: (updater) => {
      const prev = sorting.value
      sorting.value = typeof updater === 'function' ? updater(prev) : updater
      page.value = 0
    },
    onPaginationChange: (updater) => {
      const prev = { pageIndex: page.value, pageSize }
      const next = typeof updater === 'function' ? updater(prev) : updater
      page.value = next.pageIndex
    },
    onGlobalFilterChange: (updater) => {
      const prev = search.value
      search.value = typeof updater === 'function' ? updater(prev) : updater
      page.value = 0
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualSorting: true,
    manualPagination: true,
    manualFiltering: true,
    pageCount: pageCount.value,
  })

  // auto-fetch on state changes
  const filterWatch = computed(() => columnFilters ? JSON.stringify(columnFilters.value) : '')
  watch(
    [() => page.value, () => JSON.stringify(sorting.value), () => search.value, filterWatch],
    refresh,
    { immediate: true, deep: false },
  )

  return { table, rows, loading, error, refresh, totalCount, pageCount, page, search }
}
