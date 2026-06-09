<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  {
    variant: 'primary',
    type: 'button',
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const buttonClasses = computed(() => [
  'app-button',
  `app-button--${props.variant}`,
  { 'app-button--disabled': props.disabled },
])

function handleClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    return
  }

  emit('click', event)
}
</script>

<template>
  <button
    :type="type"
    :class="buttonClasses"
    :disabled="disabled"
    @click="handleClick"
  >
    <slot />
  </button>
</template>

<style scoped>
.app-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-1);
  height: var(--input-h-sm);
  min-width: var(--input-h-sm);
  padding: 0 var(--sp-2);
  border: var(--border-w) solid var(--c-border);
  border-radius: var(--radius);
  background: var(--c-surface);
  color: var(--c-text);
  font-family: var(--font-sans);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  line-height: var(--lh-tight);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease,
    color 120ms ease,
    box-shadow 120ms ease;
}

.app-button:hover:not(:disabled) {
  border-color: var(--c-border-strong);
  background: var(--c-row-hover);
}

.app-button:focus-visible {
  outline: none;
  border-color: var(--c-primary);
  box-shadow: 0 0 0 2px var(--c-primary-soft);
}

.app-button:disabled,
.app-button--disabled {
  cursor: not-allowed;
  opacity: .55;
}

.app-button--primary {
  border-color: var(--c-primary);
  background: var(--c-primary);
  color: var(--c-surface);
}

.app-button--primary:hover:not(:disabled) {
  border-color: var(--c-primary-hover);
  background: var(--c-primary-hover);
  color: var(--c-surface);
}

.app-button--secondary {
  border-color: var(--c-border-strong);
  background: var(--c-surface);
  color: var(--c-text);
}

.app-button--success {
  border-color: var(--c-success);
  background: var(--c-success);
  color: var(--c-surface);
}

.app-button--danger {
  border-color: var(--c-danger);
  background: var(--c-danger);
  color: var(--c-surface);
}

.app-button--ghost {
  border-color: transparent;
  background: transparent;
  color: var(--c-text-muted);
}

.app-button--ghost:hover:not(:disabled) {
  border-color: var(--c-border);
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
</style>
