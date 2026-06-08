export type MoneyString = string
export type DateTimeString = string

export interface ListParams {
  limit?: number
  offset?: number
  sort_by?: string
  sort_order?: 'asc' | 'desc'
  filters?: Record<string, unknown>
}

export interface ApiErrorDetail {
  field?: string
  message: string
}

export interface ApiError {
  code: string
  message: string
  details?: ApiErrorDetail[]
  request_id?: string
}

export interface ApiPagination {
  limit: number
  offset: number
  total: number | null
  returned: number
  has_more: boolean
}

export interface ApiMeta {
  pagination?: ApiPagination
  [key: string]: unknown
}

export interface ApiEnvelope<T> {
  success: boolean
  data: T | null
  meta: ApiMeta | null
  error: ApiError | null
}
