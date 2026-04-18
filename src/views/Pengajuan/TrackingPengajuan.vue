<template>
  <div class="tracking-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">Cek Status Pengajuan</h1>
        <p class="page-subtitle">Masukkan nomor registrasi untuk melihat progres pengajuan Anda</p>
      </div>
    </div>

    <!-- Search Box -->
    <div class="card search-card">
      <div class="search-form">
        <div class="search-input-group">
          <Search :size="22" class="search-big-icon" />
          <input
            v-model="noReg"
            type="text"
            class="search-big-input"
            placeholder="BPN-KNG-2025-001"
            @keyup.enter="cariPengajuan"
          />
        </div>
        <button class="btn btn-primary btn-lg" @click="cariPengajuan" :disabled="searching">
          <Loader2 v-if="searching" :size="18" class="spinning" />
          <Search v-else :size="18" />
          {{ searching ? 'Mencari...' : 'Cek Status' }}
        </button>
      </div>
      <div class="quick-demo">
        <p class="text-xs text-muted">Contoh nomor registrasi:</p>
        <div style="display:flex; gap: 8px; flex-wrap:wrap; margin-top: 6px">
          <button
            v-for="p in pengajuan.daftarPengajuan.slice(0,4)"
            :key="p.noRegistrasi"
            class="btn btn-ghost btn-sm"
            @click="() => { noReg = p.noRegistrasi; cariPengajuan() }"
          >{{ p.noRegistrasi }}</button>
        </div>
      </div>
    </div>

    <!-- Result -->
    <Transition name="slide-up">
      <div v-if="result" class="result-section">
        <!-- Info Card -->
        <div class="card result-info-card">
          <div class="result-header">
            <div>
              <p class="result-reg">{{ result.noRegistrasi }}</p>
              <h2 class="result-name">{{ result.namaPemohon }}</h2>
              <p class="result-layanan">{{ result.jenisPelayanan }}</p>
            </div>
            <span class="badge badge-lg" :class="statusBadge(result.statusTerakhir)">
              {{ result.statusTerakhir }}
            </span>
          </div>

          <div class="result-meta-grid">
            <div class="meta-item">
              <MapPin :size="15" />
              <span>{{ result.lokasiTanah }}</span>
            </div>
            <div class="meta-item">
              <Expand :size="15" />
              <span>Luas: {{ result.luasTanah }}</span>
            </div>
            <div class="meta-item">
              <Calendar :size="15" />
              <span>Diajukan: {{ formatDate(result.tanggalPengajuan) }}</span>
            </div>
            <div class="meta-item">
              <User :size="15" />
              <span>Petugas: {{ result.petugas || 'Belum ditugaskan' }}</span>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="overall-progress">
            <div class="flex-between mb-2">
              <span class="text-sm text-muted">Progres Keseluruhan</span>
              <span class="text-sm font-semibold" style="color: var(--color-accent)">{{ result.progres }}%</span>
            </div>
            <div class="progress-bar" style="height: 10px">
              <div class="progress-fill" :style="{ width: result.progres + '%' }"></div>
            </div>
          </div>
        </div>

        <!-- Timeline -->
        <div class="card">
          <h3 class="card-title" style="margin-bottom: 28px">📍 Timeline Proses</h3>
          <div class="timeline">
            <div
              v-for="(stage, i) in result.timeline"
              :key="i"
              class="timeline-item"
              :class="stage.status"
            >
              <div class="timeline-icon-col">
                <div class="timeline-icon">
                  <Check v-if="stage.status === 'done'" :size="18" />
                  <X v-else-if="stage.status === 'rejected'" :size="18" />
                  <Clock v-else-if="stage.status === 'active'" :size="18" />
                  <span v-else>{{ i + 1 }}</span>
                </div>
                <div v-if="i < result.timeline.length - 1" class="timeline-line"></div>
              </div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h4 class="timeline-title">{{ stage.tahap }}</h4>
                  <span v-if="stage.tanggal" class="timeline-date">{{ formatDate(stage.tanggal) }}</span>
                  <span v-if="stage.status === 'active'" class="badge badge-warning" style="font-size:0.65rem">Sedang Berjalan</span>
                </div>
                <p v-if="stage.keterangan" class="timeline-desc">{{ stage.keterangan }}</p>
              </div>
            </div>
          </div>

          <!-- Catatan -->
          <div v-if="result.catatan" class="catatan-box mt-4">
            <MessageCircle :size="16" />
            <div>
              <p class="font-semibold text-sm">Catatan Petugas</p>
              <p class="text-sm text-muted">{{ result.catatan }}</p>
            </div>
          </div>
        </div>

        <!-- Dokumen -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📎 Dokumen Pengajuan</h3>
          </div>
          <div class="doc-list">
            <div v-for="doc in result.dokumen" :key="doc.nama" class="doc-item">
              <FileText :size="18" style="color: var(--color-accent); flex-shrink: 0" />
              <div class="doc-detail">
                <p class="doc-name">{{ doc.nama }}</p>
                <p class="doc-meta">{{ doc.tipe }} · {{ doc.ukuran }}</p>
              </div>
              <span class="badge" :class="docBadge(doc.status)">{{ doc.status }}</span>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- Not Found -->
    <Transition name="fade">
      <div v-if="notFound" class="card not-found-card">
        <div class="empty-state">
          <SearchX :size="64" class="empty-state-icon" />
          <h3>Nomor Registrasi Tidak Ditemukan</h3>
          <p>Pastikan nomor registrasi yang Anda masukkan sudah benar</p>
          <p class="text-xs text-muted mt-4">Format: BPN-KNG-YYYY-NNN</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search, Loader2, Check, X, Clock, MapPin, Calendar, User, FileText, MessageCircle, SearchX } from 'lucide-vue-next'
import { usePengajuanStore } from '../../stores/pengajuan'

// Expand icon workaround
const Expand = { render: () => null }

const pengajuan = usePengajuanStore()
const noReg = ref('')
const result = ref(null)
const notFound = ref(false)
const searching = ref(false)

function cariPengajuan() {
  if (!noReg.value.trim()) return
  searching.value = true
  notFound.value = false
  result.value = null
  setTimeout(() => {
    const found = pengajuan.getPengajuanByNoReg(noReg.value.trim().toUpperCase())
    if (found) {
      result.value = found
    } else {
      notFound.value = true
    }
    searching.value = false
  }, 700)
}

function formatDate(d) {
  if (!d) return '-'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

function statusBadge(status) {
  const map = {
    'Selesai': 'badge-success',
    'Ditolak': 'badge-error',
    'Diproses': 'badge-muted',
    'Verifikasi Berkas': 'badge-info',
    'Survey Lapangan': 'badge-warning',
  }
  return map[status] || 'badge-muted'
}

function docBadge(status) {
  const map = { 'Disetujui': 'badge-success', 'Ditolak': 'badge-error', 'Menunggu': 'badge-muted' }
  return map[status] || 'badge-muted'
}
</script>

<style scoped>
.search-card { padding: 32px; margin-bottom: 24px; }
.search-form { display: flex; gap: 16px; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
.search-input-group { flex: 1; display: flex; align-items: center; gap: 12px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 0 20px; min-width: 200px; }
.search-input-group:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-glass); }
.search-big-icon { color: var(--text-muted); flex-shrink: 0; }
.search-big-input { flex: 1; background: none; border: none; outline: none; font-size: 1rem; color: var(--text-primary); padding: 14px 0; font-family: monospace; letter-spacing: 1px; }
.search-big-input::placeholder { font-family: 'Inter', sans-serif; letter-spacing: 0; color: var(--text-muted); }
.quick-demo { border-top: 1px solid var(--border-color); padding-top: 16px; }

.result-section { display: flex; flex-direction: column; gap: 20px; }
.result-info-card {}
.result-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.result-reg { font-family: monospace; font-size: 0.85rem; color: var(--color-accent); font-weight: 700; margin-bottom: 4px; letter-spacing: 1px; }
.result-name { font-size: 1.3rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.result-layanan { font-size: 0.85rem; color: var(--text-muted); }

.badge-lg { padding: 8px 16px; font-size: 0.85rem; }

.result-meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px; }
.meta-item { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--text-muted); }

.overall-progress {}

/* Timeline */
.timeline { display: flex; flex-direction: column; }
.timeline-item { display: flex; gap: 16px; }
.timeline-icon-col { display: flex; flex-direction: column; align-items: center; }
.timeline-icon {
  width: 44px; height: 44px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 0.9rem;
  flex-shrink: 0;
  transition: all var(--transition-normal);
}
.timeline-item.done .timeline-icon { background: var(--color-success); color: white; box-shadow: 0 0 15px rgba(39,174,96,0.4); }
.timeline-item.active .timeline-icon { background: var(--color-primary); color: white; box-shadow: 0 0 20px rgba(192,57,43,0.5); animation: pulse 2s infinite; }
.timeline-item.rejected .timeline-icon { background: var(--color-error); color: white; }
.timeline-item.pending .timeline-icon { background: var(--bg-input); color: var(--text-muted); border: 2px solid var(--border-color); }

.timeline-line { width: 2px; flex: 1; background: var(--border-color); margin: 4px 0; min-height: 24px; }
.timeline-item.done .timeline-line { background: var(--color-success); }
.timeline-item.active .timeline-line { background: linear-gradient(180deg, var(--color-primary), var(--border-color)); }

.timeline-content { flex: 1; padding-bottom: 28px; }
.timeline-header { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px; }
.timeline-title { font-size: 0.95rem; font-weight: 700; color: var(--text-primary); }
.timeline-item.pending .timeline-title { color: var(--text-muted); }
.timeline-date { font-size: 0.75rem; color: var(--text-muted); }
.timeline-desc { font-size: 0.85rem; color: var(--text-muted); line-height: 1.5; }

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 20px rgba(192,57,43,0.5); }
  50% { box-shadow: 0 0 30px rgba(192,57,43,0.8); }
}

.catatan-box { display: flex; gap: 12px; padding: 16px; background: var(--color-info-light); border: 1px solid rgba(41,128,185,0.3); border-radius: var(--radius-md); color: var(--color-info); }

.doc-list { display: flex; flex-direction: column; gap: 10px; }
.doc-item { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: var(--radius-md); }
.doc-detail { flex: 1; }
.doc-name { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
.doc-meta { font-size: 0.75rem; color: var(--text-muted); }

.not-found-card { padding: 60px 20px; }
.spinning { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.mb-2 { margin-bottom: 8px; }
.mt-4 { margin-top: 16px; }
</style>
