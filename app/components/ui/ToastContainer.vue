<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

const uiStore = useUiStore()

function getToastClasses(type: string) {
  const base = 'erp-toast'
  const variants = {
    success: 'erp-toast--success',
    error: 'erp-toast--error',
    warning: 'erp-toast--warning',
    info: 'erp-toast--info',
  }
  return `${base} ${variants[type as keyof typeof variants] || variants.info}`
}

function getToastIcon(type: string) {
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }
  return icons[type as keyof typeof icons] || icons.info
}
</script>

<template>
  <div class="erp-toast-container">
    <TransitionGroup name="toast">
      <div
        v-for="toast in uiStore.toasts"
        :key="toast.id"
        :class="getToastClasses(toast.type)"
      >
        <div class="erp-toast__icon">{{ getToastIcon(toast.type) }}</div>
        <div class="erp-toast__message">{{ toast.message }}</div>
        <button
          type="button"
          class="erp-toast__close"
          @click="uiStore.removeToast(toast.id)"
        >
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.erp-toast-container {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 400px;
}

.erp-toast {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  background: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  border-left: 4px solid;
  min-width: 300px;
}

.erp-toast--success {
  border-left-color: #10b981;
}

.erp-toast--error {
  border-left-color: #ef4444;
}

.erp-toast--warning {
  border-left-color: #f59e0b;
}

.erp-toast--info {
  border-left-color: #3b82f6;
}

.erp-toast__icon {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: bold;
  font-size: 1rem;
}

.erp-toast--success .erp-toast__icon {
  background: #d1fae5;
  color: #065f46;
}

.erp-toast--error .erp-toast__icon {
  background: #fee2e2;
  color: #991b1b;
}

.erp-toast--warning .erp-toast__icon {
  background: #fef3c7;
  color: #92400e;
}

.erp-toast--info .erp-toast__icon {
  background: #dbeafe;
  color: #1e40af;
}

.erp-toast__message {
  flex: 1;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #1f2937;
}

.erp-toast__close {
  flex-shrink: 0;
  width: 1.25rem;
  height: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: #6b7280;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  transition: color 0.2s;
}

.erp-toast__close:hover {
  color: #1f2937;
}

/* Toast animations */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(2rem);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(2rem);
}

.toast-move {
  transition: transform 0.3s ease;
}
</style>
