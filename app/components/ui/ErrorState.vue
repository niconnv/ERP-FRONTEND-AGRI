<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  message?: string
  retryLabel?: string
  code?: string
}>(), {
  title: 'Gagal memuat data',
  message: 'Terjadi gangguan saat mengambil data. Periksa koneksi atau coba lagi.',
  retryLabel: 'Coba lagi',
  code: undefined,
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <section class="app-error-state" role="alert">
    <div class="app-error-state__mark" aria-hidden="true">!</div>
    <div class="app-error-state__body">
      <div class="app-error-state__header">
        <p class="app-error-state__title">{{ title }}</p>
        <code v-if="code" class="app-error-state__code">{{ code }}</code>
      </div>
      <p class="app-error-state__message">{{ message }}</p>
      <button
        v-if="retryLabel"
        type="button"
        class="app-error-state__retry"
        @click="emit('retry')"
      >
        {{ retryLabel }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.app-error-state {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  padding: var(--sp-3);
  border: var(--border-w) solid var(--c-danger);
  border-radius: var(--radius);
  background: color-mix(in srgb, var(--c-danger) 8%, var(--c-surface));
  color: var(--c-text);
}

.app-error-state__mark {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
  border-radius: 999px;
  background: var(--c-danger);
  color: var(--c-surface);
  font-size: var(--fs-sm);
  font-weight: var(--fw-semibold);
  line-height: 1;
}

.app-error-state__body {
  min-width: 0;
  flex: 1;
}

.app-error-state__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
}

.app-error-state__title {
  margin: 0;
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-tight);
}

.app-error-state__code {
  padding: 2px var(--sp-1);
  border: var(--border-w) solid var(--c-border);
  border-radius: var(--radius-sm);
  background: var(--c-surface);
  color: var(--c-danger);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
}

.app-error-state__message {
  margin: var(--sp-1) 0 0;
  color: var(--c-text-muted);
  font-size: var(--fs-sm);
  line-height: var(--lh-base);
}

.app-error-state__retry {
  height: var(--input-h-sm);
  margin-top: var(--sp-2);
  padding: 0 var(--sp-3);
  border: var(--border-w) solid var(--c-danger);
  border-radius: var(--radius);
  background: var(--c-surface);
  color: var(--c-danger);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
}

.app-error-state__retry:hover {
  background: var(--c-danger);
  color: var(--c-surface);
}
</style>
