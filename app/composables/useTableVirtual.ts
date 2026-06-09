import { useVirtualizer, type Virtualizer } from '@tanstack/vue-virtual'

// FE06-04 — TanStack Virtual for large datasets.
// Only renders visible rows + overscan. Consumer passes ref to scroll container.

export function useTableVirtual(
  containerRef: Ref<HTMLElement | null>,
  rows: Ref<readonly { id?: string | number; [key: string]: unknown }[]>,
  options?: { estimateSize?: number; overscan?: number },
) {
  const estimateSize = options?.estimateSize ?? 34   // row-h var
  const overscan = options?.overscan ?? 5

  const virtualizer = useVirtualizer(
    computed(() => ({
      get count() { return rows.value.length },
      getScrollElement: () => containerRef.value,
      estimateSize: () => estimateSize,
      overscan,
    })),
  ) as Virtualizer<HTMLDivElement, Element>

  const virtualRows = computed(() => virtualizer.value.getVirtualItems())
  const totalSize = computed(() => virtualizer.value.getTotalSize())

  return { virtualizer, virtualRows, totalSize }
}
