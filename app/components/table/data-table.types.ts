export type SortDirection = 'asc' | 'desc'

export type ColumnAlign = 'left' | 'center' | 'right'

export interface DataTableColumn<TRow extends Record<string, unknown> = Record<string, unknown>> {
  key: keyof TRow | string
  label: string
  sortable?: boolean
  align?: ColumnAlign
  width?: string
  class?: string
}

export interface DataTableSortState {
  key: string
  direction: SortDirection
}

export interface DataTablePaginationMeta {
  page?: number
  perPage?: number
  total?: number | null
  from?: number
  to?: number
  hasMore?: boolean
}
