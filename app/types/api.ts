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
  request_id?: string
  [key: string]: unknown
}

export interface ApiEnvelope<T> {
  data?: T | null
  meta?: ApiMeta | null
  error?: ApiError | null
}

export type ApiSuccessEnvelope<T> = ApiEnvelope<T> & {
  data: T
  error?: null
}

export type ApiErrorEnvelope = ApiEnvelope<never> & {
  data?: null
  error: ApiError
}

export function isApiErrorEnvelope(response: ApiEnvelope<unknown>): response is ApiErrorEnvelope {
  return Boolean(response.error)
}

export type BackendAuthEnvelope<T> = ApiEnvelope<T>

export function isApiSuccess<T>(envelope: ApiEnvelope<T>): envelope is ApiEnvelope<T> & { data: T } {
  if (envelope.error) return false
  return envelope.data !== undefined && envelope.data !== null
}
