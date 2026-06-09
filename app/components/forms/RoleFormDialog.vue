<script setup lang="ts">
interface RoleFormData {
  id?: number
  name: string
  description: string
}

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  initialData?: RoleFormData | null
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: null,
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [data: RoleFormData]
  delete: [roleId: number]
  editPermissions: [roleId: number]
}>()

// Form state
const formData = ref<RoleFormData>({
  name: '',
  description: '',
})

const errors = ref<Record<string, string>>({})

// Watch for initialData changes (edit mode)
watch(
  () => props.initialData,
  (data) => {
    if (data) {
      formData.value = { ...data }
    } else {
      resetForm()
    }
  },
  { immediate: true },
)

function resetForm() {
  formData.value = {
    name: '',
    description: '',
  }
  errors.value = {}
}

function validate(): boolean {
  errors.value = {}
  
  if (!formData.value.name || formData.value.name.trim() === '') {
    errors.value.name = 'Role name wajib diisi'
  }
  
  if (!formData.value.description || formData.value.description.trim() === '') {
    errors.value.description = 'Description wajib diisi'
  }
  
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', formData.value)
}

function handleDelete() {
  if (props.mode === 'edit' && formData.value.id) {
    if (confirm(`Yakin hapus role ${formData.value.name}? Users with this role will lose their permissions.`)) {
      emit('delete', formData.value.id)
    }
  }
}

function handleEditPermissions() {
  if (props.mode === 'edit' && formData.value.id) {
    emit('editPermissions', formData.value.id)
  }
}

function handleClose() {
  resetForm()
  emit('close')
}
</script>

<template>
  <div v-if="open" class="erp-modal-overlay" @click.self="handleClose">
    <div class="erp-modal erp-modal--md">
      <div class="erp-modal__header">
        <h3 class="erp-modal__title">
          {{ mode === 'create' ? 'Create Role' : 'Edit Role' }}
        </h3>
        <button
          type="button"
          class="erp-modal__close"
          :disabled="submitting"
          @click="handleClose"
        >
          ×
        </button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="erp-modal__body">
          <div class="erp-form-grid">
            <!-- Role Name -->
            <div class="erp-form-group">
              <label for="name" class="erp-label erp-label--required">Role Name</label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.name }"
                :disabled="submitting"
                placeholder="Admin, Manager, User..."
              />
              <span v-if="errors.name" class="erp-error">{{ errors.name }}</span>
            </div>

            <!-- Description -->
            <div class="erp-form-group">
              <label for="description" class="erp-label erp-label--required">Description</label>
              <textarea
                id="description"
                v-model="formData.description"
                class="erp-input"
                :class="{ 'erp-input--error': errors.description }"
                :disabled="submitting"
                placeholder="Role description and responsibilities..."
                rows="4"
              />
              <span v-if="errors.description" class="erp-error">{{ errors.description }}</span>
            </div>
          </div>

          <div v-if="mode === 'edit'" class="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <p class="text-sm text-blue-800 mb-2">
              <strong>Note:</strong> To manage permissions for this role, click "Edit Permissions" below.
            </p>
          </div>
        </div>

        <div class="erp-modal__footer">
          <div class="flex items-center justify-between w-full">
            <div class="flex gap-2">
              <button
                v-if="mode === 'edit'"
                type="button"
                class="erp-btn erp-btn--danger"
                :disabled="submitting"
                @click="handleDelete"
              >
                Delete
              </button>
              <button
                v-if="mode === 'edit'"
                type="button"
                class="erp-btn erp-btn--info"
                :disabled="submitting"
                @click="handleEditPermissions"
              >
                Edit Permissions
              </button>
            </div>
            <div class="flex gap-2">
              <button
                type="button"
                class="erp-btn erp-btn--secondary"
                :disabled="submitting"
                @click="handleClose"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="erp-btn erp-btn--primary"
                :disabled="submitting"
              >
                {{ submitting ? 'Saving...' : mode === 'create' ? 'Create' : 'Update' }}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>
