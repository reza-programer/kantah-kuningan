<template>
  <div class="daftar-pengajuan">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Daftar Pengajuan</h1>
        <p class="page-subtitle">Kelola semua pengajuan sertifikat tanah</p>
      </div>
      <RouterLink to="/pengajuan/baru" class="btn btn-primary">
        <Plus :size="18" /> Pengajuan Baru
      </RouterLink>
    </div>

    <!-- Filter Bar -->
    <div class="card filter-bar">
      <div class="search-wrapper" style="flex:1; min-width: 200px">
        <Search :size="16" class="search-icon" />
        <input v-model="search" type="text" class="form-control search-input" placeholder="Cari nama pemohon, no. registrasi..." />
      </div>
      <select v-model="filterStatus" class="form-control select-filter">
        <option value="">Semua Status</option>
        <option v-for="s in statusList" :key="s" :value="s">{{ s }}</option>
      </select>
      <select v-model="filterLayanan" class="form-control select-filter">
        <option value="">Semua Layanan</option>
        <option v-for="l in layananList" :key="l" :value="l">{{ l }}</option>
      </select>
      <button class="btn btn-ghost" @click="resetFilter">
        <RotateCcw :size="16" /> Reset
      </button>
    </div>

    <!-- Stats Mini -->
    <div class="mini-stats">
      <div class="mini-stat" v-for="s in miniStats" :key="s.label">
        <span class="mini-stat-val" :style="{ color: s.color }">{{ s.val }}</span>
        <span class="mini-stat-label">{{ s.label }}</span>
      </div>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>No. Registrasi</th>
              <th>Pemohon</th>
              <th class="hide-mobile">NIK</th>
              <th>Jenis Layanan</th>
              <th class="hide-mobile">Tgl. Pengajuan</th>
              <th class="hide-mobile">Lokasi</th>
              <th>Status</th>
              <th class="hide-mobile">Progres</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filtered.length === 0">
              <td colspan="9" style="text-align:center; padding: 48px; color: var(--text-muted)">
                Tidak ada data yang sesuai
              </td>
            </tr>
            <tr v-for="row in filtered" :key="row.id">
              <td><span class="mono-badge">{{ row.noRegistrasi }}</span></td>
              <td>
                <div class="flex gap-2" style="align-items: center">
                  <div class="mini-avatar">{{ row.namaPemohon[0] }}</div>
                  <div>
                    <p style="font-size: 0.875rem; color: var(--text-primary); font-weight: 500">{{ row.namaPemohon }}</p>
                    <p style="font-size: 0.75rem; color: var(--text-muted)">{{ row.noTelp }}</p>
                  </div>
                </div>
              </td>
              <td class="hide-mobile text-muted text-sm">{{ row.nik }}</td>
              <td class="text-sm" style="max-width: 180px; white-space: normal;">{{ row.jenisPelayanan }}</td>
              <td class="hide-mobile text-muted text-sm">{{ formatDate(row.tanggalPengajuan) }}</td>
              <td class="hide-mobile text-muted text-sm">{{ row.lokasiTanah }}</td>
              <td><span class="badge" :class="statusBadge(row.statusTerakhir)">{{ row.statusTerakhir }}</span></td>
              <td class="hide-mobile" style="min-width: 120px">
                <div class="flex gap-2" style="align-items: center">
                  <div class="progress-bar" style="flex:1; height: 6px">
                    <div class="progress-fill" :style="{ width: row.progres + '%' }"></div>
                  </div>
                  <span class="text-xs text-muted">{{ row.progres }}%</span>
                </div>
              </td>
              <td>
                <div class="flex gap-2">
                  <!-- Tombol Detail -->
                  <RouterLink to="/pengajuan/tracking" class="icon-btn icon-btn-eye" data-tooltip="Lihat Detail">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  </RouterLink>
                  <!-- Tombol Berkas -->
                  <button class="icon-btn icon-btn-file" data-tooltip="Lihat Berkas" @click="openBerkasModal(row)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </button>
                  <!-- Tombol Status -->
                  <button class="icon-btn icon-btn-edit" data-tooltip="Ubah Status" @click="openStatusModal(row)" v-if="auth.isAdmin || auth.isPetugas">
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="table-footer">
        <span class="text-sm text-muted">Menampilkan {{ filtered.length }} dari {{ pengajuan.daftarPengajuan.length }} data</span>
      </div>
    </div>

    <!-- Status Modal -->
    <div class="modal-overlay" v-if="showModal" @click.self="closeModal">
      <div class="modal-box">
        <div class="modal-header">
          <h3>Ubah Status Pengajuan</h3>
          <button class="btn btn-ghost btn-sm" @click="closeModal"><RotateCcw :size="16" /> Tutup</button>
        </div>
        <div class="modal-body" style="padding-top: 20px;">
          <div class="form-group">
            <label class="form-label">Status Terakhir</label>
            <select v-model="selectedStatus" class="form-control">
              <option v-for="s in statusList" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Progres (%)</label>
            <input type="number" v-model="selectedProgres" class="form-control" min="0" max="100" />
          </div>
          <div class="flex gap-2" style="justify-content: flex-end; margin-top: 24px;">
            <button class="btn btn-ghost" @click="closeModal">Batal</button>
            <button class="btn btn-primary" @click="saveStatus" :disabled="isSaving">
              {{ isSaving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Berkas Modal -->
    <div class="modal-overlay" v-if="showBerkasModal" @click.self="closeBerkasModal">
      <div class="modal-box">
        <div class="modal-header">
          <h3>Berkas Dokumen</h3>
          <button class="btn btn-ghost btn-sm" @click="closeBerkasModal">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body" style="padding-top: 20px;">
          <div v-if="selectedDokumen && selectedDokumen.length > 0">
            <div v-for="(dok, idx) in selectedDokumen" :key="idx" class="dokumen-item">
              <div class="dokumen-info">
                <div class="dok-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div>
                  <div style="font-weight: 600; color: var(--text-primary);">{{ dok.nama }}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted);">Tipe: {{ dok.tipe }} • Ukuran: {{ dok.ukuran }}</div>
                </div>
              </div>
              <div class="dokumen-actions">
                <span class="badge" :class="dok.status === 'Disetujui' ? 'badge-success' : 'badge-warning'">{{ dok.status }}</span>
                <button class="btn btn-ghost btn-sm" @click="lihatDokumen(dok)" style="display:flex;align-items:center;gap:6px;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  Lihat
                </button>
              </div>
            </div>
          </div>
          <div v-else style="text-align: center; color: var(--text-muted); padding: 40px 0;">
            Tidak ada dokumen yang dilampirkan.
          </div>
          <div class="flex" style="justify-content: flex-end; margin-top: 20px;">
             <button class="btn btn-primary" @click="closeBerkasModal">Tutup</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview Dokumen Modal -->
    <div class="modal-overlay" v-if="showPreviewModal" @click.self="closePreviewModal">
      <div class="modal-box" style="max-width: 800px;">
        <div class="modal-header">
          <div>
            <h3>{{ previewDok?.nama }}</h3>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">{{ previewDok?.tipe }} • {{ previewDok?.ukuran }}</p>
          </div>
          <button class="btn btn-ghost btn-sm" @click="closePreviewModal">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body" style="padding-top: 12px;">
          <div class="preview-area">
            <div class="preview-placeholder">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
              <p style="margin-top: 16px; font-weight: 600; color: var(--text-primary);">{{ previewDok?.nama }}</p>
              <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">Dokumen tidak dapat ditampilkan secara langsung.<br>Silakan unduh untuk membuka file.</p>
              <a v-if="previewDok?.url" :href="previewDok.url" target="_blank" class="btn btn-primary" style="margin-top: 20px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Unduh Dokumen
              </a>
              <div v-else style="margin-top: 20px;">
                <span class="badge badge-muted">File belum tersedia di server</span>
              </div>
            </div>
          </div>
          <div class="flex" style="justify-content: flex-end; margin-top: 16px;">
            <button class="btn btn-ghost" @click="closePreviewModal">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, Plus, RotateCcw } from 'lucide-vue-next'
import { usePengajuanStore } from '../../stores/pengajuan'
import { useAuthStore } from '../../stores/auth'
import { jenisPelayanan, statusOptions } from '../../data/pengajuan'

const pengajuan = usePengajuanStore()
const auth = useAuthStore()

const search = ref('')
const filterStatus = ref('')
const filterLayanan = ref('')
const layananList = jenisPelayanan
const statusList = statusOptions

const showModal = ref(false)
const selectedRow = ref(null)
const selectedStatus = ref('')
const selectedProgres = ref(0)
const isSaving = ref(false)

const showBerkasModal = ref(false)
const selectedDokumen = ref([])

const showPreviewModal = ref(false)
const previewDok = ref(null)

const filtered = computed(() => {
  return pengajuan.daftarPengajuan.filter(p => {
    const matchSearch = !search.value ||
      p.namaPemohon.toLowerCase().includes(search.value.toLowerCase()) ||
      p.noRegistrasi.toLowerCase().includes(search.value.toLowerCase()) ||
      p.nik.includes(search.value)
    const matchStatus = !filterStatus.value || p.statusTerakhir === filterStatus.value
    const matchLayanan = !filterLayanan.value || p.jenisPelayanan === filterLayanan.value
    return matchSearch && matchStatus && matchLayanan
  })
})

const miniStats = computed(() => [
  { label: 'Total', val: pengajuan.totalPengajuan, color: 'var(--text-primary)' },
  { label: 'Diproses', val: pengajuan.totalDiproses, color: 'var(--color-accent)' },
  { label: 'Selesai', val: pengajuan.totalSelesai, color: 'var(--color-success)' },
  { label: 'Ditolak', val: pengajuan.totalDitolak, color: 'var(--color-error)' },
])

function resetFilter() {
  search.value = ''
  filterStatus.value = ''
  filterLayanan.value = ''
}

function formatDate(d) {
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
}

function statusBadge(status) {
  const map = {
    'Selesai': 'badge-success',
    'Ditolak': 'badge-error',
    'Diproses': 'badge-muted',
    'Verifikasi Berkas': 'badge-info',
    'Survey Lapangan': 'badge-warning',
    'Penerbitan': 'badge-primary',
  }
  return map[status] || 'badge-muted'
}

function openStatusModal(row) {
  selectedRow.value = row
  selectedStatus.value = row.statusTerakhir
  selectedProgres.value = row.progres || 0
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  selectedRow.value = null
}

function openBerkasModal(row) {
  let docs = row.dokumen || []
  if (typeof docs === 'string') {
    try {
      docs = JSON.parse(docs)
    } catch (e) {
      docs = []
    }
  }
  selectedDokumen.value = docs
  showBerkasModal.value = true
}

function closeBerkasModal() {
  showBerkasModal.value = false
  selectedDokumen.value = []
}

function lihatDokumen(dok) {
  previewDok.value = dok
  showPreviewModal.value = true
}

function closePreviewModal() {
  showPreviewModal.value = false
  previewDok.value = null
}

async function saveStatus() {
  if (!selectedRow.value) return
  isSaving.value = true
  try {
    await pengajuan.updateStatus(selectedRow.value.id, selectedStatus.value)
    // Note: If you want to save progres too, you may need to update the store/API to accept progres.
    // For now, this just updates status via the store.
    selectedRow.value.statusTerakhir = selectedStatus.value
    selectedRow.value.progres = selectedProgres.value
    closeModal()
  } catch (error) {
    console.error('Failed to save status', error)
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.filter-bar { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; padding: 16px 20px; }
.mini-stats { display: flex; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
.mini-stat { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 12px 24px; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.mini-stat-val { font-size: 1.5rem; font-weight: 800; font-family: 'Poppins', sans-serif; }
.mini-stat-label { font-size: 0.75rem; color: var(--text-muted); }
.mono-badge { font-family: monospace; font-size: 0.8rem; color: var(--color-accent); background: rgba(243,156,18,0.1); padding: 4px 8px; border-radius: var(--radius-sm); }
.mini-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; color: white; flex-shrink: 0; }
.table-footer { padding: 14px 16px; border-top: 1px solid var(--border-color); }

.select-filter { width: 220px; }

/* Icon Buttons */
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: transparent;
  cursor: pointer;
  transition: all 0.18s ease;
  text-decoration: none;
  flex-shrink: 0;
}
.icon-btn:hover {
  background: var(--bg-input-focus);
  border-color: var(--border-color-hover);
  transform: translateY(-1px);
}
.icon-btn-eye  { color: #2980B9; }
.icon-btn-eye:hover  { border-color: rgba(41,128,185,0.4); background: rgba(41,128,185,0.08); }
.icon-btn-file { color: #27AE60; }
.icon-btn-file:hover { border-color: rgba(39,174,96,0.4); background: rgba(39,174,96,0.08); }
.icon-btn-edit { color: #F39C12; }
.icon-btn-edit:hover { border-color: rgba(243,156,18,0.4); background: rgba(243,156,18,0.08); }

.dokumen-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  margin-bottom: 12px;
  background: rgba(255, 255, 255, 0.02);
}
.dokumen-info {
  display: flex;
  align-items: center;
  gap: 12px;
}
.dok-icon {
  background: var(--color-primary-glass);
  color: var(--color-primary);
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
}
.dokumen-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

[data-theme="light"] .dokumen-item {
  background: #F8FAFC;
}

.preview-area {
  min-height: 280px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.02);
  overflow: hidden;
}
.preview-placeholder {
  text-align: center;
  padding: 40px 24px;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .search-wrapper { width: 100%; min-width: 100% !important; }
  .select-filter { width: 100%; flex: 1; min-width: 140px; }
  .filter-bar { padding: 12px; gap: 8px; }
  .btn-ghost { width: 100%; }
  .icon-btn { width: 30px; height: 30px; }
}
</style>
