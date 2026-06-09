import { type VisibilityState } from '@tanstack/vue-table'

// FE06-06 — Column visibility toggle with localStorage persist.
// Usage: const { visibility, toggle, reset } = useColumnVisibility(tableId, defaultVisible)

export function useColumnVisibility(tableId: string, defaultVisible: string[]) {
  const storageKey = `erp-vis-${tableId}`

  function load(): Record<string, boolean> {
    try {
      const raw = localStorage.getItem(storageKey)
      if (raw) return JSON.parse(raw) as Record<string, boolean>
    } catch { /* ignore corrupt */ }
    return {}
  }

  function save(vis: VisibilityState) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(vis))
    } catch { /* quota exceeded — silent */ }
  }

  function buildVisibility(): VisibilityState {
    const saved = load()
    const out: VisibilityState = {}
    for (const col of defaultVisible) {
      out[col] = saved[col] ?? true
    }
    return out
  }

  const visibility = ref<VisibilityState>(buildVisibility())

  function toggle(columnId: string) {
    visibility.value = { ...visibility.value, [columnId]: !visibility.value[columnId] }
    save(visibility.value)
  }

  function showAll() {
    const all: VisibilityState = {}
    for (const key of Object.keys(visibility.value)) all[key] = true
    visibility.value = all
    save(all)
  }

  function reset() {
    visibility.value = buildVisibility()
    save(visibility.value)
  }

  return { visibility, toggle, showAll, reset }
}
