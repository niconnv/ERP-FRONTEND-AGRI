<script setup lang="ts">
interface EmploymentFormData {
  karyawan_id?: string
  person_id?: string
  tipe_karyawan?: string
  tanggal_masuk?: string
  tanggal_akhir_kontrak?: string | null
  status_kerja?: string
  alasan_berhenti?: string | null
}

interface Props {
  open: boolean
  mode: 'create' | 'terminate' | 'rehire'
  initialData?: EmploymentFormData | null
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: null,
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [data: EmploymentFormData]
}>()

const formData = ref<EmploymentFormData>({
  person_id: '',
  tipe_karyawan: 'SKU',
  tanggal_masuk: new Date().toISOString().split('T')[0],
  tanggal_akhir_kontrak: null,
  status_kerja: 'AKTIF',
  alasan_berhenti: null,
})

const errors = ref<Record<string, string>>({})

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
    person_id: '',
    tipe_karyawan: 'SKU',
    tanggal_masuk: new Date().toISOString().split('T')[0],
    tanggal_akhir_kontrak: null,
    status_kerja: 'AKTIF',
    alasan_berhenti: null,
  }
  errors.value = {}
}

function validate(): boolean {
  errors.value = {}
  
  if (props.mode === 'create' || props.mode === 'rehire') {
    if (!formData.value.person_id) {
      errors.value.person_id = 'Person ID wajib diisi'
    }
    if (!formData.value.tanggal_masuk) {
      errors.value.tanggal_masuk = 'Tanggal masuk wajib diisi'
    }
  }
  
  if (props.mode === 'terminate') {
    if (!formData.value.alasan_berhenti || formData.value.alasan_berhenti.trim() === '') {
      errors.value.alasan_berhenti = 'Alasan berhenti wajib diisi'
    }
  }
  
  return Object.keys(errors.value).length === 0
}

function handleSubmit() {
  if (!validate()) return
  emit('submit', formData.value)
}

function handleClose() {
  resetForm()
  emit('close')
}

const dialogTitle = computed(() => {
  if (props.mode === 'create') return 'Tambah Employment Baru'
  if (props.mode === 'terminate') return 'Terminate Employment'
  return 'Rehire Karyawan'
})
</script>

<template>
  <div v-if="open" class="erp-modal" role="dialog" aria-modal="true">
    <div class="erp-modal__panel" style="max-width: 600px">
      <div class="erp-modal__header">
        <h2 class="erp-modal__title">{{ dialogTitle }}</h2>
        <button class="erp-modal__close" type="button" @click="handleClose">×</button>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="erp-modal__body">
          <div class="erp-form-grid">
            <!-- Person ID (create/rehire only) -->
            <div v-if="mode !== 'terminate'" class="erp-form-field">
              <label class="erp-label" for="person_id">Person ID <span class="erp-required">*</span></label>
              <input
                id="person_id"
                v-model="formData.person_id"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.person_id }"
                placeholder="sdm0001"
                :disabled="mode === 'rehire'"
                required
              />
              <span v-if="errors.person_id" class="erp-error">{{ errors.person_id }}</span>
            </div>

            <!-- Tipe Karyawan (create/rehire only) -->
            <div v-if="mode !== 'terminate'" class="erp-form-field">
              <label class="erp-label" for="tipe_karyawan">Tipe Karyawan <span class="erp-required">*</span></label>
              <select id="tipe_karyawan" v-model="formData.tipe_karyawan" class="erp-input" required>
                <option value="SKU">SKU (Permanent)</option>
                <option value="PKWT">PKWT (Contract)</option>
                <option value="Probation">Probation</option>
                <option value="Harian Lepas">Harian Lepas</option>
              </select>
            </div>

            <!-- Tanggal Masuk (create/rehire only) -->
            <div v-if="mode !== 'terminate'" class="erp-form-field">
              <label class="erp-label" for="tanggal_masuk">Tanggal Masuk <span class="erp-required">*</span></label>
              <input
                id="tanggal_masuk"
                v-model="formData.tanggal_masuk"
                type="date"
                class="erp-input"
                :class="{ 'erp-input--error': errors.tanggal_masuk }"
                required
              />
              <span v-if="errors.tanggal_masuk" class="erp-error">{{ errors.tanggal_masuk }}</span>
            </div>

            <!-- Tanggal Akhir Kontrak (PKWT only) -->
            <div v-if="mode !== 'terminate' && formData.tipe_karyawan === 'PKWT'" class="erp-form-field">
              <label class="erp-label" for="tanggal_akhir_kontrak">Akhir Kontrak</label>
              <input
                id="tanggal_akhir_kontrak"
                v-model="formData.tanggal_akhir_kontrak"
                type="date"
                class="erp-input"
              />
            </div>

            <!-- Alasan Berhenti (terminate only) -->
            <div v-if="mode === 'terminate'" class="erp-form-field" style="grid-column: 1 / -1">
              <label class="erp-label" for="alasan_berhenti">Alasan Berhenti <span class="erp-required">*</span></label>
              <textarea
                id="alasan_berhenti"
                v-model="formData.alasan_berhenti"
                class="erp-input"
                :class="{ 'erp-input--error': errors.alasan_berhenti }"
                rows="4"
                placeholder="Jelaskan alasan terminate..."
                required
              ></textarea>
              <span v-if="errors.alasan_berhenti" class="erp-error">{{ errors.alasan_berhenti }}</span>
            </div>

            <!-- Info text for terminate -->
            <div v-if="mode === 'terminate'" class="erp-form-field" style="grid-column: 1 / -1">
              <p class="erp-muted text-sm">
                ⚠️ Terminate akan mengubah status_kerja menjadi NONAKTIF dan mencatat tanggal keluar.
              </p>
            </div>
          </div>
        </div>

        <div class="erp-modal__footer">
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
              class="erp-btn"
              :class="mode === 'terminate' ? 'erp-btn--danger' : 'erp-btn--primary'"
              :disabled="submitting"
            >
              {{ submitting ? 'Memproses...' : mode === 'terminate' ? 'Terminate' : 'Simpan' }}
            </button>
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
