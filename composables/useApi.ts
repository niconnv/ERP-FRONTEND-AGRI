import type { FetchError } from 'ofetch'
import type { ApiEnvelope, ApiError } from '~/types/api'

function normalizeApiError(error: unknown): ApiError {
  const fetchError = error as FetchError<ApiEnvelope<unknown>>
  const apiError = fetchError.data?.error
  if (apiError) return apiError

  return {
    code: fetchError.statusCode ? `HTTP_${fetchError.statusCode}` : 'API_ERROR',
    message: fetchError.message || 'Terjadi kesalahan koneksi API.',
  }
}

function shouldAttachIdempotency(method?: string) {
  return ['POST', 'PATCH'].includes((method ?? '').toUpperCase())
}

export async function useApi<T>(path: string, options: Parameters<typeof $fetch>[1] = {}) {
  const config = useRuntimeConfig()
  const auth = useAuthStore()
  const headers = new Headers(options.headers as HeadersInit | undefined)
  const method = String(options.method ?? 'GET')

  auth.hydrateFromStorage()

  if (auth.accessToken) {
    headers.set('Authorization', `Bearer ${auth.accessToken}`)
  }

  if (shouldAttachIdempotency(method) && !headers.has('Idempotency-Key')) {
    headers.set('Idempotency-Key', crypto.randomUUID())
  }

  async function requestOnce() {
    return await $fetch<ApiEnvelope<T>>(path, {
      ...options,
      baseURL: config.public.apiBase,
      headers,
    })
  }

  try {
    const response = await requestOnce()
    if (!response.success || response.error) {
      throw response.error ?? new Error('API_ERROR')
    }
    return response
  } catch (error) {
    const apiError = normalizeApiError(error)
    if (apiError.code !== 'UNAUTHENTICATED') throw apiError

    const refreshed = await auth.refreshOnce(async () => {
      const refresh = await $fetch<ApiEnvelope<{ access_token: string; refresh_token: string }>>('/auth/refresh', {
        baseURL: config.public.apiBase,
        method: 'POST',
        body: { refresh_token: auth.refreshToken },
      })
      if (!refresh.success || !refresh.data) throw refresh.error ?? new Error('REFRESH_FAILED')
      return refresh.data
    })

    if (!refreshed || !auth.accessToken) throw apiError
    headers.set('Authorization', `Bearer ${auth.accessToken}`)
    const retry = await requestOnce()
    if (!retry.success || retry.error) throw retry.error ?? new Error('API_ERROR')
    return retry
  }
}
