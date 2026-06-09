// FE07-03 — useFormDialog: Generic modal/dialog state management for CRUD forms
//
// Pattern: open() for create, edit(item) for edit mode, close() resets.
// Handles mode detection, current item, and submit coordination.

export type FormMode = 'create' | 'edit'

export interface UseFormDialogOptions<T> {
  onSubmit?: (data: T, mode: FormMode) => Promise<void> | void
  onDelete?: (item: T) => Promise<void> | void
}

export function useFormDialog<T extends Record<string, unknown>>(
  options?: UseFormDialogOptions<T>,
) {
  const isOpen = ref(false)
  const mode = ref<FormMode>('create')
  const currentItem = ref<T | null>(null)
  const submitting = ref(false)
  const deleting = ref(false)

  function open() {
    mode.value = 'create'
    currentItem.value = null
    isOpen.value = true
  }

  function edit(item: T) {
    mode.value = 'edit'
    currentItem.value = { ...item } as T
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
    // Delay reset to avoid flash during close animation
    setTimeout(() => {
      mode.value = 'create'
      currentItem.value = null
      submitting.value = false
      deleting.value = false
    }, 200)
  }

  async function submit(data: T) {
    if (!options?.onSubmit) return
    submitting.value = true
    try {
      await options.onSubmit(data, mode.value)
      close()
    } catch (error) {
      // Error handling delegated to caller (toast/alert in component)
      throw error
    } finally {
      submitting.value = false
    }
  }

  async function deleteItem(item: T) {
    if (!options?.onDelete) return
    deleting.value = true
    try {
      await options.onDelete(item)
      close()
    } catch (error) {
      throw error
    } finally {
      deleting.value = false
    }
  }

  return {
    isOpen: readonly(isOpen),
    mode: readonly(mode),
    currentItem: readonly(currentItem),
    submitting: readonly(submitting),
    deleting: readonly(deleting),
    open,
    edit,
    close,
    submit,
    deleteItem,
  }
}
