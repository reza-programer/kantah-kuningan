<template>
  <div class="form-pengajuan">
    <div class="form-container">
      <div class="page-header text-center">
        <div>
          <h1 class="page-title">Ajukan Sertifikat Tanah</h1>
          <p class="page-subtitle">Isi formulir di bawah ini dengan data yang benar dan lengkap</p>
        </div>
      </div>

      <!-- Stepper -->
      <div class="stepper-bar">
      <div v-for="(step, i) in steps" :key="i" class="step-item" :class="{ active: currentStep === i, done: currentStep > i }">
        <div class="step-circle">
          <Check v-if="currentStep > i" :size="16" />
          <span v-else>{{ i + 1 }}</span>
        </div>
        <span class="step-label">{{ step.label }}</span>
        <div v-if="i < steps.length - 1" class="step-line" :class="{ done: currentStep > i }"></div>
      </div>
    </div>

    <!-- Form Content -->
    <div class="card form-card">
      <!-- Step 1: Data Pemohon -->
      <Transition name="slide-up" mode="out-in">
        <div v-if="currentStep === 0" key="step0">
          <h3 class="step-title">👤 Data Pemohon</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Nama Lengkap <span class="required">*</span></label>
              <input v-model="form.namaPemohon" type="text" class="form-control" placeholder="Sesuai KTP" required />
            </div>
            <div class="form-group">
              <label class="form-label">NIK / No. KTP <span class="required">*</span></label>
              <input v-model="form.nik" type="text" class="form-control" placeholder="16 digit NIK" maxlength="16" required />
            </div>
            <div class="form-group">
              <label class="form-label">No. Telepon / HP <span class="required">*</span></label>
              <input v-model="form.noTelp" type="tel" class="form-control" placeholder="08xx-xxxx-xxxx" required />
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input v-model="form.email" type="email" class="form-control" placeholder="nama@email.com" />
            </div>
            <div class="form-group" style="grid-column: 1 / -1">
              <label class="form-label">Alamat Lengkap <span class="required">*</span></label>
              <textarea v-model="form.alamat" class="form-control" rows="3" placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan" required></textarea>
            </div>
          </div>
        </div>

        <!-- Step 2: Data Tanah -->
        <div v-else-if="currentStep === 1" key="step1">
          <h3 class="step-title">🗺️ Data Tanah</h3>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Lokasi / Desa <span class="required">*</span></label>
              <input v-model="form.lokasiDesa" type="text" class="form-control" placeholder="Nama desa/kelurahan" required />
            </div>
            <div class="form-group">
              <label class="form-label">Kecamatan <span class="required">*</span></label>
              <select v-model="form.lokasiKecamatan" class="form-control" required>
                <option value="">-- Pilih Kecamatan --</option>
                <option v-for="kec in kecamatanList" :key="kec" :value="kec">Kec. {{ kec }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Luas Tanah (m²) <span class="required">*</span></label>
              <input v-model="form.luasTanah" type="number" class="form-control" placeholder="Contoh: 250" min="1" required />
            </div>
            <div class="form-group">
              <label class="form-label">Penggunaan Tanah</label>
              <select v-model="form.penggunaan" class="form-control">
                <option value="">-- Pilih --</option>
                <option>Perumahan</option>
                <option>Pertanian</option>
                <option>Komersial</option>
                <option>Pemerintahan</option>
                <option>Lainnya</option>
              </select>
            </div>
            <div class="form-group" style="grid-column: 1 / -1">
              <label class="form-label">Keterangan Batas Tanah</label>
              <textarea v-model="form.batasTanah" class="form-control" rows="3" placeholder="Sebutkan batas utara, selatan, timur, barat tanah"></textarea>
            </div>
          </div>
        </div>

        <!-- Step 3: Jenis Layanan -->
        <div v-else-if="currentStep === 2" key="step2">
          <h3 class="step-title">📋 Jenis Layanan</h3>
          <p class="text-muted text-sm mb-6">Pilih jenis layanan pertanahan yang ingin Anda ajukan</p>
          <div class="layanan-grid">
            <label
              v-for="jenis in jenisList"
              :key="jenis"
              class="layanan-card"
              :class="{ selected: form.jenisPelayanan === jenis }"
            >
              <input type="radio" v-model="form.jenisPelayanan" :value="jenis" style="display:none" />
              <div class="layanan-radio">
                <div class="layanan-dot" :class="{ active: form.jenisPelayanan === jenis }"></div>
              </div>
              <span>{{ jenis }}</span>
            </label>
          </div>
          <div class="form-group mt-6">
            <label class="form-label">Keterangan Tambahan</label>
            <textarea v-model="form.keterangan" class="form-control" rows="3" placeholder="Tuliskan keterangan tambahan jika diperlukan..."></textarea>
          </div>
        </div>

        <!-- Step 4: Upload & Review -->
        <div v-else-if="currentStep === 3" key="step3">
          <h3 class="step-title">📎 Upload Dokumen & Konfirmasi</h3>
          <div class="doc-upload-list">
            <div v-for="doc in requiredDocs" :key="doc.nama" class="doc-upload-item">
              <div class="doc-info">
                <FileText :size="20" style="color: var(--color-accent)" />
                <div>
                  <p class="doc-name">{{ doc.nama }}</p>
                  <p class="doc-desc">{{ doc.desc }}</p>
                </div>
              </div>
              <div class="doc-upload-action">
                <label class="btn btn-ghost btn-sm" style="cursor:pointer">
                  <Upload :size="14" /> Pilih File
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" style="display:none" @change="e => handleFileUpload(e, doc.nama)" />
                </label>
                <span v-if="uploadedFiles[doc.nama]" class="upload-done">
                  <Check :size="14" /> {{ uploadedFiles[doc.nama] }}
                </span>
              </div>
            </div>
          </div>

          <!-- Review -->
          <div class="review-section mt-6">
            <h4 class="review-title">Ringkasan Pengajuan</h4>
            <div class="review-grid">
              <div class="review-row"><span>Nama Pemohon</span><span>{{ form.namaPemohon || '-' }}</span></div>
              <div class="review-row"><span>NIK</span><span>{{ form.nik || '-' }}</span></div>
              <div class="review-row"><span>No. Telepon</span><span>{{ form.noTelp || '-' }}</span></div>
              <div class="review-row"><span>Lokasi Tanah</span><span>{{ form.lokasiDesa }}, {{ form.lokasiKecamatan }}</span></div>
              <div class="review-row"><span>Luas Tanah</span><span>{{ form.luasTanah }} m²</span></div>
              <div class="review-row"><span>Jenis Layanan</span><span>{{ form.jenisPelayanan || '-' }}</span></div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Step Navigation -->
      <div class="step-nav">
        <button class="btn btn-ghost" @click="prevStep" :disabled="currentStep === 0">
          <ChevronLeft :size="18" /> Sebelumnya
        </button>

        <div class="step-dots">
          <span v-for="(_, i) in steps" :key="i" class="step-dot" :class="{ active: currentStep === i }"></span>
        </div>

        <button v-if="currentStep < steps.length - 1" class="btn btn-primary" @click="nextStep">
          Selanjutnya <ChevronRight :size="18" />
        </button>
        <button v-else class="btn btn-success" @click="submitPengajuan" :disabled="submitting">
          <Loader2 v-if="submitting" :size="18" class="spinning" />
          <CheckCircle v-else :size="18" />
          {{ submitting ? 'Mengirim...' : 'Kirim Pengajuan' }}
        </button>
      </div>
    </div>

      <!-- Success Modal -->
      <Transition name="fade">
        <div v-if="showSuccess" class="modal-overlay" @click.self="closeSuccess">
          <div class="modal-box success-modal">
            <div class="success-icon">✅</div>
            <h2>Pengajuan Berhasil!</h2>
            <p>Nomor registrasi Anda:</p>
            <div class="success-reg">{{ successNoReg }}</div>
            <p class="text-sm text-muted mt-4">Simpan nomor ini untuk tracking status pengajuan Anda</p>
            <div class="flex gap-3 mt-6">
              <RouterLink to="/pengajuan/tracking" class="btn btn-primary" style="flex:1; justify-content:center">
                Tracking Sekarang
              </RouterLink>
              <button class="btn btn-ghost" @click="closeSuccess" style="flex:1">Tutup</button>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Check, ChevronLeft, ChevronRight, FileText, Upload, CheckCircle, Loader2 } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { usePengajuanStore } from '../../stores/pengajuan'
import { jenisPelayanan } from '../../data/pengajuan'

const pengajuan = usePengajuanStore()
const toast = useToast()

const currentStep = ref(0)
const submitting = ref(false)
const showSuccess = ref(false)
const successNoReg = ref('')
const uploadedFiles = ref({})

const steps = [
  { label: 'Data Pemohon' },
  { label: 'Data Tanah' },
  { label: 'Jenis Layanan' },
  { label: 'Upload & Konfirm' },
]

const jenisList = jenisPelayanan
const kecamatanList = [
  'Kuningan', 'Cigugur', 'Kadugede', 'Nusaherang', 'Ciniru', 'Hantara',
  'Selajambe', 'Subang', 'Cilebak', 'Ciwaru', 'Karangkancana', 'Cibingbin',
  'Cibeureum', 'Luragung', 'Cimahi', 'Cidahu', 'Kalimanggis', 'Ciawigebang',
  'Cipicung', 'Sindangagung', 'Garawangi', 'Maleber', 'Lebakwangi', 'Kramatmulya',
  'Jalaksana', 'Japara', 'Cigandamekar', 'Cilimus', 'Pancalang', 'Mandirancan',
  'Pasawahan', 'Haurgeulis'
]

const form = ref({
  namaPemohon: '', nik: '', noTelp: '', email: '', alamat: '',
  lokasiDesa: '', lokasiKecamatan: '', luasTanah: '', penggunaan: '', batasTanah: '',
  jenisPelayanan: '', keterangan: '',
})

const requiredDocs = [
  { nama: 'KTP', desc: 'Kartu Tanda Penduduk pemohon (PDF/JPG maks 5MB)' },
  { nama: 'KK', desc: 'Kartu Keluarga pemohon (PDF/JPG maks 5MB)' },
  { nama: 'Bukti Tanah', desc: 'Girik / Letter C / Akta Jual Beli / dll (PDF maks 5MB)' },
  { nama: 'SPPT PBB', desc: 'Surat Pemberitahuan Pajak Terutang PBB tahun terakhir' },
]

function handleFileUpload(e, nama) {
  const file = e.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`File ${nama} melebihi batas 5MB!`)
      return
    }
    uploadedFiles.value[nama] = file.name
    toast.success(`${nama} berhasil diupload`)
  }
}

function nextStep() {
  if (currentStep.value === 0) {
    if (!form.value.namaPemohon || !form.value.nik || !form.value.noTelp || !form.value.alamat) {
      toast.warning('Lengkapi semua data pemohon yang wajib diisi!')
      return
    }
  }
  if (currentStep.value === 1) {
    if (!form.value.lokasiDesa || !form.value.lokasiKecamatan || !form.value.luasTanah) {
      toast.warning('Lengkapi data tanah terlebih dahulu!')
      return
    }
  }
  if (currentStep.value === 2 && !form.value.jenisPelayanan) {
    toast.warning('Pilih jenis layanan terlebih dahulu!')
    return
  }
  currentStep.value++
}

function prevStep() {
  if (currentStep.value > 0) currentStep.value--
}

async function submitPengajuan() {
  submitting.value = true
  await new Promise(r => setTimeout(r, 1200))
  const lokasiTanah = `${form.value.lokasiDesa}, Kec. ${form.value.lokasiKecamatan}`
  try {
    const noReg = await pengajuan.tambahPengajuan({
      ...form.value,
      lokasiTanah,
      luasTanah: form.value.luasTanah + ' m²',
      dokumen: Object.keys(uploadedFiles.value).map(k => ({ nama: uploadedFiles.value[k], tipe: k, status: 'Menunggu', ukuran: '- MB' })),
    })
    successNoReg.value = noReg
    submitting.value = false
    showSuccess.value = true
  } catch (error) {
    submitting.value = false
    toast.error(error.message || 'Terjadi kesalahan')
  }
}

function closeSuccess() {
  showSuccess.value = false
  currentStep.value = 0
  form.value = { namaPemohon: '', nik: '', noTelp: '', email: '', alamat: '', lokasiDesa: '', lokasiKecamatan: '', luasTanah: '', penggunaan: '', batasTanah: '', jenisPelayanan: '', keterangan: '' }
  uploadedFiles.value = {}
}
</script>

<style scoped>
.form-container {
  max-width: 900px;
  margin: 0 auto;
  padding-bottom: 40px;
}

.text-center {
  text-align: center;
  justify-content: center;
}

.form-card {
  padding: 32px 40px;
  box-shadow: var(--shadow-sm);
  background: var(--bg-surface);
}

.stepper-bar {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
  overflow-x: auto;
  padding: 0 16px 8px;
}

.step-item {
  display: flex;
  align-items: center;
  flex: 1;
  position: relative;
}

.step-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 2px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-muted);
  background: var(--bg-surface);
  flex-shrink: 0;
  transition: all var(--transition-normal);
}

.step-item.active .step-circle {
  border-color: var(--color-primary);
  color: white;
  background: var(--color-primary);
  box-shadow: 0 0 20px rgba(192,57,43,0.4);
}

.step-item.done .step-circle {
  border-color: var(--color-success);
  color: white;
  background: var(--color-success);
}

.step-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
  margin-left: 10px;
  white-space: nowrap;
}

.step-item.active .step-label { color: var(--color-primary-light); }
.step-item.done .step-label { color: var(--color-success); }

.step-line {
  flex: 1;
  height: 2px;
  background: var(--border-color);
  margin: 0 12px;
  transition: background var(--transition-normal);
}
.step-line.done { background: var(--color-success); }

.step-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  gap: 12px;
}

.form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
@media (max-width: 640px) { .form-grid-2 { grid-template-columns: 1fr; } }

.form-label {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.8px;
  color: var(--text-secondary);
}

.form-control {
  padding: 14px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  font-size: 0.95rem;
  color: var(--text-primary);
}

.form-control:focus {
  background: var(--bg-surface);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-glass);
}

.required { color: var(--color-error); font-weight: bold; }

.layanan-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
@media (max-width: 640px) { .layanan-grid { grid-template-columns: 1fr; } }

.layanan-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.layanan-card:hover { background: var(--bg-input-focus); border-color: var(--border-color-hover); }
.layanan-card.selected { background: var(--color-primary-glass); border-color: var(--color-primary); color: var(--text-primary); }

.layanan-radio { flex-shrink: 0; }
.layanan-dot { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--border-color); transition: all var(--transition-fast); }
.layanan-dot.active { border-color: var(--color-primary); background: var(--color-primary); }

/* Document Upload */
.doc-upload-list { display: flex; flex-direction: column; gap: 12px; }
.doc-upload-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--bg-input);
  gap: 12px;
  flex-wrap: wrap;
}
.doc-info { display: flex; align-items: center; gap: 12px; flex: 1; }
.doc-name { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
.doc-desc { font-size: 0.75rem; color: var(--text-muted); margin-top: 2px; }
.doc-upload-action { display: flex; align-items: center; gap: 10px; }
.upload-done { display: flex; align-items: center; gap: 4px; font-size: 0.75rem; color: var(--color-success); }

/* Review */
.review-section { background: var(--bg-input); border-radius: var(--radius-md); padding: 20px; border: 1px solid var(--border-color); }
.review-title { font-size: 0.875rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 16px; }
.review-grid { display: flex; flex-direction: column; gap: 10px; }
.review-row { display: flex; justify-content: space-between; font-size: 0.875rem; }
.review-row span:first-child { color: var(--text-muted); }
.review-row span:last-child { color: var(--text-primary); font-weight: 600; }

/* Navigation */
.step-nav { display: flex; align-items: center; justify-content: space-between; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--border-color); }
.step-dots { display: flex; gap: 8px; }
.step-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--border-color); transition: background var(--transition-normal); }
.step-dot.active { background: var(--color-primary); }

/* Success Modal */
.success-modal { text-align: center; padding: 48px 32px; }
.success-icon { font-size: 4rem; margin-bottom: 20px; }
.success-reg { margin: 12px auto; padding: 12px 24px; background: var(--bg-input); border: 1px solid var(--color-accent); border-radius: var(--radius-md); font-family: monospace; font-size: 1.2rem; color: var(--color-accent); font-weight: 700; letter-spacing: 2px; display: inline-block; }

.spinning { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.mb-6 { margin-bottom: 24px; }
</style>
