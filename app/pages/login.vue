<script setup lang="ts">
import { FetchError } from 'ofetch'

interface LoginForm {
  username: string
  password: string
  tenantId: number
}

definePageMeta({ layout: false })

const auth = useAuthStore()
const route = useRoute()
const form = reactive<LoginForm>({
  username: '',
  password: '',
  tenantId: 1,
})
const localError = ref<string | null>(null)

const errorMessage = computed(() => auth.loginError ?? localError.value)
const canSubmit = computed(() => Boolean(form.username && form.password && form.tenantId && !auth.loginPending))

async function handleSubmit() {
  if (!canSubmit.value) return
  localError.value = null

  try {
    await auth.login({ username: form.username, password: form.password, tenantId: form.tenantId })
    await navigateTo(getSafeRedirect(route.query.redirect))
  } catch (error) {
    localError.value = extractLoginMessage(error)
  }
}

function getSafeRedirect(redirect: unknown): string {
  if (typeof redirect !== 'string') return '/'
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return '/'
  return redirect
}

function extractLoginMessage(error: unknown): string {
  if (error instanceof FetchError) {
    return error.data?.error?.message ?? error.message
  }

  if (error instanceof Error) return error.message
  return 'Login gagal. Periksa username/password, tenant, atau koneksi API.'
}
</script>

<template>
  <main class="min-h-screen grid place-items-center bg-[var(--c-bg)] px-4">
    <section class="erp-card w-full max-w-[360px]">
      <div class="erp-card__header">Login ERP Agri</div>
      <form class="erp-card__body grid gap-3" @submit.prevent="handleSubmit">
        <p class="erp-help">
          Masuk memakai endpoint aktif <span class="erp-mono">/api/v1/core/auth/login</span> dari konfigurasi <span class="erp-mono">apiBase</span>.
        </p>

        <p v-if="errorMessage" class="erp-alert erp-alert--danger" role="alert">
          {{ errorMessage }}
        </p>

        <label class="grid gap-1">
          <span class="erp-label">Username</span>
          <input
            v-model.trim="form.username"
            class="erp-input"
            type="text"
            autocomplete="username"
            :disabled="auth.loginPending"
            required
          >
        </label>
        <label class="grid gap-1">
          <span class="erp-label">Password</span>
          <input
            v-model="form.password"
            class="erp-input"
            type="password"
            autocomplete="current-password"
            :disabled="auth.loginPending"
            required
          >
        </label>
        <label class="grid gap-1">
          <span class="erp-label">Tenant ID</span>
          <input
            v-model.number="form.tenantId"
            class="erp-input"
            type="number"
            min="1"
            :disabled="auth.loginPending"
            required
          >
        </label>
        <button class="erp-btn erp-btn--primary" type="submit" :disabled="!canSubmit">
          {{ auth.loginPending ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>
    </section>
  </main>
</template>
