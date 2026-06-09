<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  rows?: number
}>(), {
  title: 'Memuat data',
  description: 'Mohon tunggu, data operasional sedang diproses.',
  rows: 3,
})
</script>

<template>
  <section class="app-loading-state" role="status" aria-live="polite">
    <div class="app-loading-state__spinner" aria-hidden="true" />
    <div class="app-loading-state__content">
      <p class="app-loading-state__title">{{ title }}</p>
      <p class="app-loading-state__description">{{ description }}</p>
      <div class="app-loading-state__skeleton" aria-hidden="true">
        <span
          v-for="row in rows"
          :key="row"
          class="app-loading-state__bar"
          :class="`app-loading-state__bar--${((row - 1) % 3) + 1}`"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.app-loading-state {
  display: flex;
  align-items: flex-start;
  gap: var(--sp-3);
  padding: var(--sp-3);
  border: var(--border-w) solid var(--c-border);
  border-radius: var(--radius);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  color: var(--c-text);
}

.app-loading-state__spinner {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  border: 2px solid var(--c-primary-soft);
  border-top-color: var(--c-primary);
  border-radius: 999px;
  animation: app-loading-state-spin 800ms linear infinite;
}

.app-loading-state__content {
  min-width: 0;
  flex: 1;
}

.app-loading-state__title {
  margin: 0;
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  line-height: var(--lh-tight);
}

.app-loading-state__description {
  margin: var(--sp-1) 0 0;
  color: var(--c-text-muted);
  font-size: var(--fs-sm);
  line-height: var(--lh-tight);
}

.app-loading-state__skeleton {
  display: grid;
  gap: var(--sp-1);
  margin-top: var(--sp-3);
}

.app-loading-state__bar {
  height: 8px;
  border-radius: var(--radius-sm);
  background: linear-gradient(90deg, var(--c-row-stripe), var(--c-primary-soft), var(--c-row-stripe));
  background-size: 200% 100%;
  animation: app-loading-state-pulse 1200ms ease-in-out infinite;
}

.app-loading-state__bar--1 { width: 88%; }
.app-loading-state__bar--2 { width: 68%; }
.app-loading-state__bar--3 { width: 78%; }

@keyframes app-loading-state-spin {
  to { transform: rotate(360deg); }
}

@keyframes app-loading-state-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
