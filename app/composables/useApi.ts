import { FetchError, ofetch } from 'ofetch'
import type { ApiEnvelope, ApiError, ApiMeta } from '~/types/api'

export interface ApiResponse<T> {
  data: T
  meta: ApiMeta | null
}

type FetchOptions = Parameters<typeof $fetch>[1]
type BackendEnvelope<T> = ApiEnvelope<T>

const AUTH_ERROR_CODES = new Set(['UNAUTHENTICATED', 'UNAUTHORIZED', 'TOKEN_EXPIRED', 'INVALID_TOKEN'])
const apiFetch = ofetch.create({ retry: 0, credentials: 'omit' })

function normalizeApiError(error: unknown): ApiError {
  if (isApiError(error)) return error
  const fetchError = error as FetchError<BackendEnvelope<unknown>>
  const apiError = fetchError.data?.error
  if (apiError) return normalizeBackendError(apiError, fetchError.statusCode)

  return {
    code: fetchError.statusCode ? `HTTP_${fetchError.statusCode}` : 'API_ERROR',
    message: fetchError.message || 'Terjadi kesalahan koneksi API.',
  }
}

function normalizeBackendError(error: ApiError, statusCode?: number): ApiError {
  if (statusCode === 401 && !AUTH_ERROR_CODES.has(error.code)) return { ...error, code: 'UNAUTHENTICATED' }
  if (statusCode === 403 && error.code !== 'FORBIDDEN') return { ...error, code: 'FORBIDDEN' }
  return error
}

function isApiError(error: unknown): error is ApiError {
  return Boolean(error && typeof error === 'object' && 'code' in error && 'message' in error)
}

function shouldAttachIdempotency(method?: string) {
  return ['POST', 'PATCH', 'PUT', 'DELETE'].includes((method ?? '').toUpperCase())
}

function normalizePath(path: string) {
  if (/^https?:\/\//i.test(path)) return path
  return path.startsWith('/') ? path : `/${path}`
}

function unwrapEnvelope<T>(response: BackendEnvelope<T>): ApiResponse<T> {
  if (response.error) throw response.error
  if (response.data === null || typeof response.data === 'undefined') throw { code: 'EMPTY_RESPONSE', message: 'API tidak mengembalikan data.' }
  return { data: response.data as T, meta: response.meta ?? null }
}

export async function useApi<T>(path: string, options: FetchOptions = {}): Promise<ApiResponse<T>> {
  const config = useRuntimeConfig()
  const auth = useAuthStore()
  const headers = new Headers(options.headers as HeadersInit | undefined)
  const method = String(options.method ?? 'GET')
  const requestPath = normalizePath(path)

  auth.hydrateFromStorage()

  if (auth.accessToken) headers.set('Authorization', `Bearer ${auth.accessToken}`)
  if (shouldAttachIdempotency(method) && !headers.has('Idempotency-Key')) headers.set('Idempotency-Key', crypto.randomUUID())

  async function requestOnce() {
    const response = await apiFetch<BackendEnvelope<T>>(requestPath, {
      ...(options as Record<string, unknown>),
      baseURL: config.public.apiBase,
      headers,
    })
    return unwrapEnvelope(response)
  }

  try {
    return await requestOnce()
  } catch (error) {
    const apiError = normalizeApiError(error)
    if (!AUTH_ERROR_CODES.has(apiError.code)) throw apiError

    const refreshed = await auth.refreshOnce()
    if (!refreshed || !auth.accessToken) throw apiError

    headers.set('Authorization', `Bearer ${auth.accessToken}`)
    return await requestOnce()
  }
}
