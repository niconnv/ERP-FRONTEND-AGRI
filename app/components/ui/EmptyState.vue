<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  actionLabel?: string
}>(), {
  title: 'Tidak ada data',
  description: 'Belum ada data untuk filter atau konteks yang dipilih.',
  actionLabel: undefined,
})

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <section class="app-empty-state">
    <div class="app-empty-state__icon" aria-hidden="true">
      <span />
    </div>
    <div class="app-empty-state__content">
      <p class="app-empty-state__title">{{ title }}</p>
      <p class="app-empty-state__description">{{ description }}</p>
    </div>
    <button
      v-if="actionLabel"
      type="button"
      class="app-empty-state__action"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </section>
</template>

<style scoped>
.app-empty-state {
  display: grid;
  place-items: center;
  gap: var(--sp-2);
  min-height: 150px;
  padding: var(--sp-4);
  border: var(--border-w) dashed var(--c-border-strong);
  border-radius: var(--radius);
  background: var(--c-row-stripe);
  color: var(--c-text);
  text-align: center;
}

.app-empty-state__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: var(--border-w) solid var(--c-border);
  border-radius: 999px;
  background: var(--c-surface);
  color: var(--c-text-muted);
}

.app-empty-state__icon span {
  width: 18px;
  height: 12px;
  border: var(--border-w) solid currentColor;
  border-top: 0;
  border-radius: 0 0 var(--radius-sm) var(--radius-sm);
  box-shadow: 0 -5px 0 -1px var(--c-surface), 0 -6px 0 0 currentColor;
}

.app-empty-state__content {
  display: grid;
  gap: var(--sp-1);
  max-width: 360px;
}

.app-empty-state__title {
  margin: 0;
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-tight);
}

.app-empty-state__description {
  margin: 0;
  color: var(--c-text-muted);
  font-size: var(--fs-sm);
  line-height: var(--lh-base);
}

.app-empty-state__action {
  height: var(--input-h-sm);
  padding: 0 var(--sp-3);
  border: var(--border-w) solid var(--c-primary);
  border-radius: var(--radius);
  background: var(--c-primary);
  color: var(--c-surface);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  line-height: var(--lh-tight);
  cursor: pointer;
}

.app-empty-state__action:hover {
  border-color: var(--c-primary-hover);
  background: var(--c-primary-hover);
}
</style>
