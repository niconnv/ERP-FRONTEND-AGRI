<script setup lang="ts">
type AppBadgeVariant = 'pending' | 'approved' | 'rejected' | 'returned' | 'info' | 'neutral'

const props = withDefaults(defineProps<{
  variant?: AppBadgeVariant
  label?: string
}>(), {
  variant: 'neutral',
  label: undefined,
})

const variantLabels: Record<AppBadgeVariant, string> = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  returned: 'Dikembalikan',
  info: 'Info',
  neutral: 'Netral',
}

const variantClasses: Record<AppBadgeVariant, string> = {
  pending: 'app-badge--pending',
  approved: 'app-badge--approved',
  rejected: 'app-badge--rejected',
  returned: 'app-badge--returned',
  info: 'app-badge--info',
  neutral: 'app-badge--neutral',
}

const displayLabel = computed(() => props.label ?? variantLabels[props.variant])
const badgeClass = computed(() => variantClasses[props.variant])
</script>

<template>
  <span class="app-badge" :class="badgeClass">
    <span class="app-badge__dot" aria-hidden="true" />
    <span>{{ displayLabel }}</span>
  </span>
</template>

<style scoped>
.app-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-1);
  max-width: 100%;
  padding: 2px var(--sp-2);
  border: var(--border-w) solid currentColor;
  border-radius: var(--radius-sm);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
  line-height: var(--lh-tight);
  white-space: nowrap;
}

.app-badge__dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: 999px;
  background: currentColor;
}

.app-badge--pending {
  color: var(--c-warning);
  background: color-mix(in srgb, var(--c-warning) 12%, var(--c-surface));
}

.app-badge--approved {
  color: var(--c-success);
  background: color-mix(in srgb, var(--c-success) 12%, var(--c-surface));
}

.app-badge--rejected {
  color: var(--c-danger);
  background: color-mix(in srgb, var(--c-danger) 12%, var(--c-surface));
}

.app-badge--returned,
.app-badge--info {
  color: var(--c-info);
  background: color-mix(in srgb, var(--c-info) 12%, var(--c-surface));
}

.app-badge--neutral {
  color: var(--c-text-muted);
  background: color-mix(in srgb, var(--c-border) 55%, var(--c-surface));
}
</style>
