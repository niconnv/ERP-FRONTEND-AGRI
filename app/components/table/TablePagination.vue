<script setup lang="ts">
// FE06-03 — Pagination component with page numbers, NOT inside DataTable.
// Decoupled so DataTable stays generic; consumer wires pagination alongside.

const props = withDefaults(defineProps<{
  page: number          // 0-indexed
  pageCount: number     // >= 1
  totalCount: number
  loading?: boolean
}>(), { loading: false })

const emit = defineEmits<{ pageChange: [page: number] }>()

const pages = computed(() => {
  const max = 7
  const current = props.page
  const last = props.pageCount - 1
  if (props.pageCount <= max) return Array.from({ length: props.pageCount }, (_, i) => i)

  const result: (number | string)[] = [0]
  const start = Math.max(1, current - 1)
  const end = Math.min(last - 1, current + 1)

  if (start > 1) result.push('...')
  for (let i = start; i <= end; i++) result.push(i)
  if (end < last - 1) result.push('...')
  result.push(last)
  return result
})

const from = computed(() => props.totalCount > 0 ? props.page * 20 + 1 : 0)
const to = computed(() => Math.min((props.page + 1) * 20, props.totalCount))
</script>

<template>
  <div class="erp-pagination">
    <span class="erp-pagination__summary">{{ from }}-{{ to }} dari {{ totalCount }}</span>
    <nav class="erp-pagination__nav" aria-label="Pagination">
      <button
        class="erp-btn erp-btn--ghost erp-btn--sm"
        :disabled="page <= 0 || loading"
        @click="emit('pageChange', page - 1)"
      >Sebelumnya</button>
      <button
        v-for="idx in pages"
        :key="typeof idx === 'string' ? `sep-${idx}-${Math.random()}` : idx"
        :class="[
          'erp-btn',
          idx === page ? 'erp-btn--primary' : 'erp-btn--ghost',
          'erp-btn--sm',
        ]"
        :disabled="typeof idx === 'string' || loading"
        @click="typeof idx === 'number' && emit('pageChange', idx)"
      >
        {{ idx === '...' ? '…' : (typeof idx === 'number' ? idx + 1 : idx) }}
      </button>
      <button
        class="erp-btn erp-btn--ghost erp-btn--sm"
        :disabled="page >= pageCount - 1 || loading"
        @click="emit('pageChange', page + 1)"
      >Berikutnya</button>
    </nav>
  </div>
</template>

<style scoped>
.erp-pagination {
  display: flex; align-items: center; justify-content: space-between;
  gap: var(--sp-2); padding: var(--sp-1) var(--sp-2);
  border-top: var(--border-w) solid var(--c-border); background: var(--c-surface);
}
.erp-pagination__summary { color: var(--c-text-muted); font-size: var(--fs-xs); }
.erp-pagination__nav { display: flex; align-items: center; gap: 2px; }
</style>
