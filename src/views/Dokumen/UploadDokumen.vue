<template>
  <div class="upload-page">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Upload & Validasi Dokumen</h1>
        <p class="page-subtitle">Upload dokumen pendukung pengajuan sertifikat tanah</p>
      </div>
    </div>

    <!-- Upload Zone -->
    <div class="card">
      <h3 class="card-title mb-4">📎 Upload Dokumen Baru</h3>
      <div
        class="drop-zone"
        :class="{ dragover: isDragging }"
        @dragover.prevent="isDragging = true"
        @dragleave="isDragging = false"
        @drop.prevent="onDrop"
        @click="triggerFileInput"
      >
        <input ref="fileInput" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" style="display:none" @change="onFileChange" />
        <div class="drop-icon">
          <CloudUpload :size="48" />
        </div>
        <h4 class="drop-title">Seret & Lepas File di Sini</h4>
        <p class="drop-sub">atau klik untuk memilih file</p>
        <p class="drop-hint">Format: PDF, JPG, PNG · Maks. 5MB per file</p>
      </div>

      <!-- Upload Queue -->
      <div v-if="uploadQueue.length > 0" class="upload-queue">
        <h4 class="queue-title">File Dipilih ({{ uploadQueue.length }})</h4>
        <div class="queue-grid">
          <div v-for="(f, i) in uploadQueue" :key="i" class="queue-item">
            <div class="queue-item-icon" :style="{ background: fileIconBg(f.type) }">
              <FileText :size="20" v-if="f.type.includes('pdf')" />
              <ImageIcon :size="20" v-else />
            </div>
            <div class="queue-item-info">
              <p class="queue-file-name">{{ f.name }}</p>
              <p class="queue-file-meta">{{ formatSize(f.size) }}</p>
              <div class="queue-type-select">
                <select v-model="f.kategori" class="form-control" style="font-size:0.75rem; padding:4px 8px">
                  <option value="">Pilih Kategori</option>
                  <option v-for="k in kategoriOptions" :key="k">{{ k }}</option>
                </select>
              </div>
            </div>
            <div class="queue-item-right">
              <span v-if="f.valid" class="valid-badge">✓ Valid</span>
              <span v-else class="invalid-badge">✗ {{ f.error }}</span>
              <button class="remove-btn" @click="removeFromQueue(i)">✕</button>
            </div>
          </div>
        </div>
        <div class="flex gap-3 mt-4">
          <button class="btn btn-primary" @click="uploadAll" :disabled="uploading || !uploadQueue.some(f => f.valid)">
            <Loader2 v-if="uploading" :size="16" class="spinning" />
            <Upload v-else :size="16" />
            {{ uploading ? 'Mengupload...' : 'Upload Semua' }}
          </button>
          <button class="btn btn-ghost" @click="uploadQueue = []">Hapus Semua</button>
        </div>
      </div>
    </div>

    <!-- Document List -->
    <div class="card mt-4">
      <div class="card-header">
        <h3 class="card-title">📋 Daftar Dokumen</h3>
        <div class="flex gap-2">
          <select v-model="filterDokStatus" class="form-control" style="width:180px; font-size:0.8rem; padding: 6px 10px">
            <option value="">Semua Status</option>
            <option>Menunggu</option>
            <option>Disetujui</option>
            <option>Ditolak</option>
          </select>
        </div>
      </div>
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>File</th>
              <th>Kategori</th>
              <th>Ukuran</th>
              <th>No. Registrasi</th>
              <th>Tanggal Upload</th>
              <th>Status</th>
              <th v-if="auth.isAdmin || auth.isPetugas">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="doc in filteredDocs" :key="doc.id">
              <td>
                <div class="flex gap-2" style="align-items:center">
                  <div class="file-icon" :style="{background: doc.tipe === 'pdf' ? 'rgba(192,57,43,0.2)' : 'rgba(41,128,185,0.2)'}">
                    <FileText :size="16" v-if="doc.tipe === 'pdf'" style="color:#E74C3C" />
                    <ImageIcon :size="16" v-else style="color:#2980B9" />
                  </div>
                  <span class="text-sm" style="color:var(--text-primary)">{{ doc.nama }}</span>
                </div>
              </td>
              <td><span class="badge badge-secondary">{{ doc.kategori }}</span></td>
              <td class="text-sm text-muted">{{ doc.ukuran }}</td>
              <td><span class="code-text">{{ doc.noReg }}</span></td>
              <td class="text-sm text-muted">{{ formatDate(doc.tanggal) }}</td>
              <td><span class="badge" :class="docBadge(doc.status)">{{ doc.status }}</span></td>
              <td v-if="auth.isAdmin || auth.isPetugas">
                <div class="flex gap-2" v-if="doc.status === 'Menunggu'">
                  <button class="btn btn-success btn-sm" @click="approveDoc(doc)">
                    <Check :size="13" /> Setujui
                  </button>
                  <button class="btn btn-danger btn-sm" @click="rejectDoc(doc)">
                    <X :size="13" /> Tolak
                  </button>
                </div>
                <span v-else class="text-xs text-muted">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CloudUpload, FileText, Upload, Loader2, Check, X } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/auth'
import { pengajuanData } from '../../data/pengajuan'

const ImageIcon = { template: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>` }

const auth = useAuthStore()
const toast = useToast()

const fileInput = ref(null)
const isDragging = ref(false)
const uploading = ref(false)
const uploadQueue = ref([])
const filterDokStatus = ref('')

const kategoriOptions = ['KTP', 'KK', 'Bukti Tanah', 'SPPT PBB', 'Akta', 'Sertifikat', 'Surat Kuasa', 'Lainnya']

// Build doc list from pengajuan data
const docList = ref(pengajuanData.flatMap(p =>
  p.dokumen.map((d, i) => ({
    id: p.id * 100 + i,
    nama: d.nama,
    kategori: d.tipe,
    tipe: d.nama.toLowerCase().endsWith('.pdf') ? 'pdf' : 'img',
    ukuran: d.ukuran,
    noReg: p.noRegistrasi,
    tanggal: p.tanggalPengajuan,
    status: d.status,
  }))
))

const filteredDocs = computed(() => docList.value.filter(d => !filterDokStatus.value || d.status === filterDokStatus.value))

function triggerFileInput() { fileInput.value?.click() }

function onDrop(e) {
  isDragging.value = false
  processFiles(e.dataTransfer.files)
}

function onFileChange(e) { processFiles(e.target.files) }

function processFiles(files) {
  Array.from(files).forEach(f => {
    const maxSize = 5 * 1024 * 1024
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    const valid = f.size <= maxSize && allowedTypes.includes(f.type)
    uploadQueue.value.push({
      name: f.name,
      size: f.size,
      type: f.type,
      kategori: '',
      valid,
      error: !valid ? (f.size > maxSize ? 'File terlalu besar (>5MB)' : 'Format tidak didukung') : '',
    })
  })
}

function removeFromQueue(i) { uploadQueue.value.splice(i, 1) }
function fileIconBg(type) { return type.includes('pdf') ? 'rgba(192,57,43,0.2)' : 'rgba(41,128,185,0.2)' }
function formatSize(bytes) { return bytes < 1024 * 1024 ? (bytes / 1024).toFixed(0) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB' }
function formatDate(d) { return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d)) }
function docBadge(s) { return { Disetujui: 'badge-success', Ditolak: 'badge-error', Menunggu: 'badge-muted' }[s] || 'badge-muted' }

async function uploadAll() {
  uploading.value = true
  await new Promise(r => setTimeout(r, 1500))
  const valid = uploadQueue.value.filter(f => f.valid)
  valid.forEach(f => {
    docList.value.unshift({
      id: Date.now() + Math.random(),
      nama: f.name,
      kategori: f.kategori || 'Lainnya',
      tipe: f.type.includes('pdf') ? 'pdf' : 'img',
      ukuran: formatSize(f.size),
      noReg: '-',
      tanggal: new Date().toISOString().split('T')[0],
      status: 'Menunggu',
    })
  })
  uploadQueue.value = []
  uploading.value = false
  toast.success(`${valid.length} dokumen berhasil diupload!`)
}

function approveDoc(doc) {
  doc.status = 'Disetujui'
  toast.success(`Dokumen ${doc.nama} disetujui`)
}

function rejectDoc(doc) {
  doc.status = 'Ditolak'
  toast.warning(`Dokumen ${doc.nama} ditolak`)
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
.mt-4 { margin-top: 16px; }

.drop-zone {
  border: 2px dashed var(--border-color);
  border-radius: var(--radius-lg);
  padding: 60px 20px;
  text-align: center;
  cursor: pointer;
  transition: all var(--transition-normal);
}
.drop-zone:hover, .drop-zone.dragover {
  border-color: var(--color-primary);
  background: var(--color-primary-glass);
}
.drop-icon { color: var(--text-muted); margin-bottom: 16px; display: flex; justify-content: center; }
.drop-zone:hover .drop-icon, .drop-zone.dragover .drop-icon { color: var(--color-primary-light); }
.drop-title { font-size: 1rem; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.drop-sub { color: var(--text-muted); font-size: 0.875rem; margin-bottom: 4px; }
.drop-hint { font-size: 0.75rem; color: var(--text-muted); margin-top: 8px; }

.upload-queue { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border-color); }
.queue-title { font-size: 0.85rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
.queue-grid { display: flex; flex-direction: column; gap: 10px; }

.queue-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
}
.queue-item-icon {
  width: 40px; height: 40px; border-radius: var(--radius-md);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; color: white;
}
.queue-item-info { flex: 1; min-width: 0; }
.queue-file-name { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.queue-file-meta { font-size: 0.75rem; color: var(--text-muted); }
.queue-type-select { margin-top: 6px; }
.queue-item-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
.valid-badge { font-size: 0.7rem; color: var(--color-success); font-weight: 700; }
.invalid-badge { font-size: 0.7rem; color: var(--color-error); font-weight: 700; }
.remove-btn { color: var(--text-muted); font-size: 0.8rem; padding: 2px 6px; border-radius: var(--radius-sm); }
.remove-btn:hover { color: var(--color-error); }

.file-icon { width: 32px; height: 32px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.code-text { font-family: monospace; font-size: 0.78rem; color: var(--color-accent); background: rgba(243,156,18,0.08); padding: 2px 6px; border-radius: 4px; }

.spinning { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
