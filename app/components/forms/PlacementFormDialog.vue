<script setup lang="ts">
interface PlacementFormData {
  placement_id?: string
  karyawan_id?: string
  person_id?: string
  unit_kerja?: string
  divisi?: string | null
  departemen?: string | null
  tanggal_efektif?: string
  alasan_transfer?: string | null
}

interface Props {
  open: boolean
  mode: 'create' | 'transfer'
  initialData?: PlacementFormData | null
  submitting?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: null,
  submitting: false,
})

const emit = defineEmits<{
  close: []
  submit: [data: PlacementFormData]
}>()

const formData = ref<PlacementFormData>({
  karyawan_id: '',
  unit_kerja: '',
  divisi: null,
  departemen: null,
  tanggal_efektif: new Date().toISOString().split('T')[0],
  alasan_transfer: null,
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
    karyawan_id: '',
    unit_kerja: '',
    divisi: null,
    departemen: null,
    tanggal_efektif: new Date().toISOString().split('T')[0],
    alasan_transfer: null,
  }
  errors.value = {}
}

function validate(): boolean {
  errors.value = {}
  
  if (!formData.value.karyawan_id) {
    errors.value.karyawan_id = 'Karyawan ID wajib diisi'
  }
  
  if (!formData.value.unit_kerja || formData.value.unit_kerja.trim() === '') {
    errors.value.unit_kerja = 'Unit kerja wajib diisi'
  }
  
  if (!formData.value.tanggal_efektif) {
    errors.value.tanggal_efektif = 'Tanggal efektif wajib diisi'
  }
  
  if (props.mode === 'transfer' && (!formData.value.alasan_transfer || formData.value.alasan_transfer.trim() === '')) {
    errors.value.alasan_transfer = 'Alasan transfer wajib diisi'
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
  return props.mode === 'create' ? 'Tambah Placement Baru' : 'Transfer Placement'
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
            <!-- Karyawan ID (create only) -->
            <div v-if="mode === 'create'" class="erp-form-field">
              <label class="erp-label" for="karyawan_id">Karyawan ID <span class="erp-required">*</span></label>
              <input
                id="karyawan_id"
                v-model="formData.karyawan_id"
                type="text"
                class="erp-input"
                :class="{ 'erp-input--error': errors.karyawan_id }"
                placeholder="KRY-001"
                required
              />
              <span v-if="errors.karyawan_id" class="erp-error">{{ errors.karyawan_id }}</span>
            </div>

            <!-- Unit Kerja -->
            <div class="erp-form-field">
              <label class="erp-label" for="unit_kerja">Unit Kerja <span class="erp-required">*</span></label>
              <select id="unit_kerja" v-model="formData.unit_kerja" class="erp-input" :class="{ 'erp-input--error': errors.unit_kerja }" required>
                <option value="">-- Pilih Unit --</option>
                <option value="HO">HO (Head Office)</option>
                <option value="EST">EST (Estate)</option>
                <option value="PKS">PKS (Pabrik Kelapa Sawit)</option>
                <option value="Workshop">Workshop</option>
              </select>
              <span v-if="errors.unit_kerja" class="erp-error">{{ errors.unit_kerja }}</span>
            </div>

            <!-- Divisi -->
            <div class="erp-form-field">
              <label class="erp-label" for="divisi">Divisi</label>
              <input
                id="divisi"
                v-model="formData.divisi"
                type="text"
                class="erp-input"
                placeholder="e.g. AFD-01, LAB, HR"
              />
            </div>

            <!-- Departemen -->
            <div class="erp-form-field">
              <label class="erp-label" for="departemen">Departemen</label>
              <input
                id="departemen"
                v-model="formData.departemen"
                type="text"
                class="erp-input"
                placeholder="e.g. PANEN, QC, ADMIN"
              />
            </div>

            <!-- Tanggal Efektif -->
            <div class="erp-form-field">
              <label class="erp-label" for="tanggal_efektif">Tanggal Efektif <span class="erp-required">*</span></label>
              <input
                id="tanggal_efektif"
                v-model="formData.tanggal_efektif"
                type="date"
                class="erp-input"
                :class="{ 'erp-input--error': errors.tanggal_efektif }"
                required
              />
              <span v-if="errors.tanggal_efektif" class="erp-error">{{ errors.tanggal_efektif }}</span>
            </div>

            <!-- Alasan Transfer (transfer only) -->
            <div v-if="mode === 'transfer'" class="erp-form-field" style="grid-column: 1 / -1">
              <label class="erp-label" for="alasan_transfer">Alasan Transfer <span class="erp-required">*</span></label>
              <textarea
                id="alasan_transfer"
                v-model="formData.alasan_transfer"
                class="erp-input"
                :class="{ 'erp-input--error': errors.alasan_transfer }"
                rows="3"
                placeholder="Jelaskan alasan transfer..."
                required
              ></textarea>
              <span v-if="errors.alasan_transfer" class="erp-error">{{ errors.alasan_transfer }}</span>
            </div>

            <!-- Info text -->
            <div class="erp-form-field" style="grid-column: 1 / -1">
              <p class="erp-muted text-sm">
                ℹ️ {{ mode === 'create' ? 'Placement baru akan menjadi placement aktif untuk karyawan.' : 'Transfer akan membuat placement snapshot baru dan menonaktifkan yang lama.' }}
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
              class="erp-btn erp-btn--primary"
              :disabled="submitting"
            >
              {{ submitting ? 'Menyimpan...' : mode === 'create' ? 'Simpan' : 'Transfer' }}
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
