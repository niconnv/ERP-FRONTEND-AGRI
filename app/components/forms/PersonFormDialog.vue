<script setup lang="ts">
import { useApi } from '~/composables/useApi'

interface PersonFormData {
  person_id?: string
  nama: string
  jenkel?: string | null
  agama?: string | null
  tempat_lahir?: string | null
  tanggal_lahir?: string | null
  no_hp?: string | null
  email?: string | null
  alamat?: string | null
}

interface Props {
  open: boolean
  mode: 'create' | 'edit'
  initialData?: PersonFormData | null
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: null,
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [data: PersonFormData]
  delete: [personId: string]
}>()

// Form state
const formData = ref<PersonFormData>({
  nama: '',
  jenkel: null,
  agama: null,
  tempat_lahir: null,
  tanggal_lahir: null,
  no_hp: null,
  email: null,
  alamat: null,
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
    nama: '',
    jenkel: null,
    agama: null,
    tempat_lahir: null,
    tanggal_lahir: null,
    no_hp: null,
    email: null,
    alamat: null,
  }
  errors.value = {}
}

function validate(): boolean {
  errors.value = {}
  
  if (!formData.value.nama || formData.value.nama.trim() === '') {
    errors.value.nama = 'Nama wajib diisi'
  }
  
  if (formData.value.email && !formData.value.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    errors.value.email = 'Format email tidak valid'
  }
  
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', formData.value)
}

function handleDelete() {
  if (props.mode === 'edit' && formData.value.person_id) {
    if (confirm('Yakin hapus person ini? Tindakan tidak bisa dibatalkan.')) {
      emit('delete', formData.value.person_id)
    }
  }
}

function handleClose() {
  resetForm()
  emit('close')
}
</script>

<template>
  <div v-if="open" class="erp-modal" role="dialog" aria-modal="true">
    <div class="erp-modal__panel" style="max-width: 600px">
      <div class="erp-modal__header">
        <h2 class="erp-modal__title">
          {{ mode === 'create' ? 'Tambah Person Baru' : 'Edit Person' }}
        </h2>
        <button class="erp-modal__close" type="button" @click="handleClose">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="erp-modal__body">
          <div class="erp-form-grid">
            <!-- Nama -->
            <div class="erp-form-field">
              <label class="erp-label" for="nama">Nama <span class="erp-required">*</span></label>
              <input
                id="nama"
                v-model="formData.nama"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.nama }"
                placeholder="Nama lengkap"
                required
              />
              <span v-if="errors.nama" class="erp-error">{{ errors.nama }}</span>
            </div>

            <!-- Jenis Kelamin -->
            <div class="erp-form-field">
              <label class="erp-label" for="jenkel">Jenis Kelamin</label>
              <select id="jenkel" v-model="formData.jenkel" class="erp-input">
                <option :value="null">-- Pilih --</option>
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>

            <!-- Agama -->
            <div class="erp-form-field">
              <label class="erp-label" for="agama">Agama</label>
              <select id="agama" v-model="formData.agama" class="erp-input">
                <option :value="null">-- Pilih --</option>
                <option value="Islam">Islam</option>
                <option value="Kristen">Kristen</option>
                <option value="Katolik">Katolik</option>
                <option value="Hindu">Hindu</option>
                <option value="Buddha">Buddha</option>
                <option value="Konghucu">Konghucu</option>
              </select>
            </div>

            <!-- Tempat Lahir -->
            <div class="erp-form-field">
              <label class="erp-label" for="tempat_lahir">Tempat Lahir</label>
              <input
                id="tempat_lahir"
                v-model="formData.tempat_lahir"
                type="text"
                class="erp-input"
                placeholder="Kota/kabupaten"
              />
            </div>

            <!-- Tanggal Lahir -->
            <div class="erp-form-field">
              <label class="erp-label" for="tanggal_lahir">Tanggal Lahir</label>
              <input
                id="tanggal_lahir"
                v-model="formData.tanggal_lahir"
                type="date"
                class="erp-input"
              />
            </div>

            <!-- No HP -->
            <div class="erp-form-field">
              <label class="erp-label" for="no_hp">No HP</label>
              <input
                id="no_hp"
                v-model="formData.no_hp"
                type="tel"
                class="erp-input"
                placeholder="+62 812 xxxx xxxx"
              />
            </div>

            <!-- Email -->
            <div class="erp-form-field">
              <label class="erp-label" for="email">Email</label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                class="erp-input"
                :class="{ 'erp-input--error': errors.email }"
                placeholder="nama@domain.com"
              />
              <span v-if="errors.email" class="erp-error">{{ errors.email }}</span>
            </div>

            <!-- Alamat -->
            <div class="erp-form-field" style="grid-column: 1 / -1">
              <label class="erp-label" for="alamat">Alamat</label>
              <textarea
                id="alamat"
                v-model="formData.alamat"
                class="erp-input"
                rows="3"
                placeholder="Alamat lengkap"
              ></textarea>
            </div>
          </div>
        </div>

        <div class="erp-modal__footer">
          <div class="flex justify-between w-full">
            <button
              v-if="mode === 'edit'"
              type="button"
              class="erp-btn erp-btn--danger"
              :disabled="submitting"
              @click="handleDelete"
            >
              Hapus
            </button>
            <div class="flex gap-2 ml-auto">
              <button
                type="button"
                class="erp-btn"
                :disabled="submitting"
                @click="handleClose"
              >
                Batal
              </button>
              <button
                type="submit"
                class="erp-btn erp-btn--primary"
                :disabled="submitting"
              >
                {{ submitting ? 'Menyimpan...' : mode === 'create' ? 'Simpan' : 'Update' }}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.erp-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.erp-form-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.erp-required {
  color: var(--erp-color-danger, #dc2626);
}

.erp-error {
  font-size: 0.875rem;
  color: var(--erp-color-danger, #dc2626);
}
</style>
