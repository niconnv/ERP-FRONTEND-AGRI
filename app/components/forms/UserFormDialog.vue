<script setup lang="ts">
interface UserFormData {
  id?: number
  username: string
  email: string
  password?: string
  full_name: string
  is_active: boolean
}

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  initialData?: UserFormData | null
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: null,
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [data: UserFormData]
  delete: [userId: number]
  resetPassword: [userId: number]
}>()

// Form state
const formData = ref<UserFormData>({
  username: '',
  email: '',
  password: '',
  full_name: '',
  is_active: true,
})

const errors = ref<Record<string, string>>({})

// Watch for initialData changes (edit mode)
watch(
  () => props.initialData,
  (data) => {
    if (data) {
      formData.value = { ...data, password: '' } // Clear password in edit mode
    } else {
      resetForm()
    }
  },
  { immediate: true },
)

function resetForm() {
  formData.value = {
    username: '',
    email: '',
    password: '',
    full_name: '',
    is_active: true,
  }
  errors.value = {}
}

function validate(): boolean {
  errors.value = {}
  
  if (!formData.value.username || formData.value.username.trim() === '') {
    errors.value.username = 'Username wajib diisi'
  }
  
  if (!formData.value.full_name || formData.value.full_name.trim() === '') {
    errors.value.full_name = 'Full name wajib diisi'
  }
  
  if (!formData.value.email || !formData.value.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    errors.value.email = 'Format email tidak valid'
  }
  
  // Password required only on create
  if (props.mode === 'create' && (!formData.value.password || formData.value.password.length < 8)) {
    errors.value.password = 'Password minimal 8 karakter'
  }
  
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  
  const payload = { ...formData.value }
  
  // Remove password if empty in edit mode
  if (props.mode === 'edit' && !payload.password) {
    delete payload.password
  }
  
  emit('submit', payload)
}

function handleDelete() {
  if (props.mode === 'edit' && formData.value.id) {
    if (confirm(`Yakin hapus user ${formData.value.username}? Tindakan tidak bisa dibatalkan.`)) {
      emit('delete', formData.value.id)
    }
  }
}

function handleResetPassword() {
  if (props.mode === 'edit' && formData.value.id) {
    if (confirm(`Reset password untuk user ${formData.value.username}?`)) {
      emit('resetPassword', formData.value.id)
    }
  }
}

function handleClose() {
  resetForm()
  emit('close')
}
</script>

<template>
  <div v-if="open" class="erp-modal-overlay" @click.self="handleClose">
    <div class="erp-modal erp-modal--lg">
      <div class="erp-modal__header">
        <h3 class="erp-modal__title">
          {{ mode === 'create' ? 'Create User' : 'Edit User' }}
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
            <!-- Username -->
            <div class="erp-form-group">
              <label for="username" class="erp-label erp-label--required">Username</label>
              <input
                id="username"
                v-model="formData.username"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.username }"
                :disabled="mode === 'edit' || submitting"
                placeholder="john.doe"
              />
              <span v-if="errors.username" class="erp-error">{{ errors.username }}</span>
            </div>

            <!-- Full Name -->
            <div class="erp-form-group">
              <label for="full_name" class="erp-label erp-label--required">Full Name</label>
              <input
                id="full_name"
                v-model="formData.full_name"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.full_name }"
                :disabled="submitting"
                placeholder="John Doe"
              />
              <span v-if="errors.full_name" class="erp-error">{{ errors.full_name }}</span>
            </div>

            <!-- Email -->
            <div class="erp-form-group">
              <label for="email" class="erp-label erp-label--required">Email</label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                class="erp-input"
                :class="{ 'erp-input--error': errors.email }"
                :disabled="submitting"
                placeholder="john.doe@example.com"
              />
              <span v-if="errors.email" class="erp-error">{{ errors.email }}</span>
            </div>

            <!-- Password (create) / Password Reset (edit) -->
            <div v-if="mode === 'create'" class="erp-form-group">
              <label for="password" class="erp-label erp-label--required">Password</label>
              <input
                id="password"
                v-model="formData.password"
                type="password"
                class="erp-input"
                :class="{ 'erp-input--error': errors.password }"
                :disabled="submitting"
                placeholder="Minimal 8 karakter"
              />
              <span v-if="errors.password" class="erp-error">{{ errors.password }}</span>
            </div>

            <!-- Active Status -->
            <div class="erp-form-group">
              <label class="erp-label">Status</label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input
                  v-model="formData.is_active"
                  type="checkbox"
                  class="erp-checkbox"
                  :disabled="submitting"
                />
                <span>Active</span>
              </label>
            </div>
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
                class="erp-btn erp-btn--secondary"
                :disabled="submitting"
                @click="handleResetPassword"
              >
                Reset Password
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
