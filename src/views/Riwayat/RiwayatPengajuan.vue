<template>
  <div class="riwayat-page">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Riwayat & Arsip Pengajuan</h1>
        <p class="page-subtitle">Semua pengajuan sertifikat tanah yang pernah dilakukan</p>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="card filter-bar mb-4">
      <div class="search-wrapper" style="flex:1">
        <Search :size="16" class="search-icon" />
        <input v-model="search" type="text" class="form-control search-input" placeholder="Cari nama pemohon, no. registrasi..." />
      </div>
      <select v-model="filterStatus" class="form-control" style="width: 190px">
        <option value="">Semua Status</option>
        <option v-for="s in statusList" :key="s">{{ s }}</option>
      </select>
      <input v-model="filterFrom" type="date" class="form-control" style="width: 160px" title="Dari tanggal" />
      <input v-model="filterTo" type="date" class="form-control" style="width: 160px" title="Sampai tanggal" />
      <button class="btn btn-ghost" @click="resetFilter">
        <RotateCcw :size="16" />
      </button>
    </div>

    <!-- Arsip List -->
    <div class="arsip-list">
      <div v-if="filtered.length === 0" class="card">
        <div class="empty-state">
          <Archive :size="64" class="empty-state-icon" />
          <h3>Tidak ada riwayat pengajuan</h3>
          <p>Coba ubah filter pencarian Anda</p>
        </div>
      </div>

      <div v-for="row in filtered" :key="row.id" class="arsip-card card">
        <div class="arsip-header" @click="toggleExpand(row.id)">
          <div class="arsip-left">
            <span class="arsip-reg">{{ row.noRegistrasi }}</span>
            <div class="arsip-info">
              <h4 class="arsip-name">{{ row.namaPemohon }}</h4>
              <p class="arsip-layanan">{{ row.jenisPelayanan }}</p>
            </div>
          </div>
          <div class="arsip-right">
            <div class="arsip-meta">
              <span class="text-xs text-muted">{{ formatDate(row.tanggalPengajuan) }}</span>
              <span class="badge" :class="statusBadge(row.statusTerakhir)">{{ row.statusTerakhir }}</span>
            </div>
            <div class="arsip-progress">
              <div class="progress-bar" style="height: 6px; width: 100px">
                <div class="progress-fill" :style="{ width: row.progres + '%' }"></div>
              </div>
              <span class="text-xs text-muted">{{ row.progres }}%</span>
            </div>
            <ChevronDown :size="18" class="expand-icon" :class="{ rotated: expandedIds.includes(row.id) }" />
          </div>
        </div>

        <!-- Expanded Detail -->
        <Transition name="slide-down">
          <div v-if="expandedIds.includes(row.id)" class="arsip-detail">
            <div class="arsip-detail-grid">
              <div>
                <p class="detail-label">NIK</p>
                <p class="detail-val">{{ row.nik }}</p>
              </div>
              <div>
                <p class="detail-label">No. Telepon</p>
                <p class="detail-val">{{ row.noTelp }}</p>
              </div>
              <div>
                <p class="detail-label">Lokasi Tanah</p>
                <p class="detail-val">{{ row.lokasiTanah }}</p>
              </div>
              <div>
                <p class="detail-label">Luas</p>
                <p class="detail-val">{{ row.luasTanah }}</p>
              </div>
            </div>

            <div class="arsip-docs">
              <p class="detail-label mb-2">Dokumen ({{ row.dokumen.length }})</p>
              <div class="docs-grid">
                <div v-for="doc in row.dokumen" :key="doc.nama" class="doc-chip">
                  <FileText :size="12" />
                  <span>{{ doc.nama }}</span>
                  <span class="badge badge-sm" :class="docBadge(doc.status)">{{ doc.status }}</span>
                </div>
              </div>
            </div>

            <div class="arsip-actions">
              <button class="btn btn-ghost btn-sm" @click="downloadArsip(row)">
                <Download :size="14" /> Download Berkas
              </button>
              <RouterLink to="/pengajuan/tracking" class="btn btn-secondary btn-sm">
                <Eye :size="14" /> Tracking
              </RouterLink>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, RotateCcw, Archive, ChevronDown, FileText, Eye, Download } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { usePengajuanStore } from '../../stores/pengajuan'
import { statusOptions } from '../../data/pengajuan'

const pengajuan = usePengajuanStore()
const toast = useToast()

const search = ref('')
const filterStatus = ref('')
const filterFrom = ref('')
const filterTo = ref('')
const expandedIds = ref([])
const statusList = statusOptions

const filtered = computed(() => {
  return pengajuan.daftarPengajuan.filter(p => {
    const q = search.value.toLowerCase()
    const matchQ = !q || p.namaPemohon.toLowerCase().includes(q) || p.noRegistrasi.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || p.statusTerakhir === filterStatus.value
    const matchFrom = !filterFrom.value || p.tanggalPengajuan >= filterFrom.value
    const matchTo = !filterTo.value || p.tanggalPengajuan <= filterTo.value
    return matchQ && matchStatus && matchFrom && matchTo
  })
})

function resetFilter() {
  search.value = ''
  filterStatus.value = ''
  filterFrom.value = ''
  filterTo.value = ''
}

function toggleExpand(id) {
  const idx = expandedIds.value.indexOf(id)
  if (idx > -1) expandedIds.value.splice(idx, 1)
  else expandedIds.value.push(id)
}

function formatDate(d) {
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

function statusBadge(s) {
  return { 'Selesai': 'badge-success', 'Ditolak': 'badge-error', 'Diproses': 'badge-muted', 'Verifikasi Berkas': 'badge-info', 'Survey Lapangan': 'badge-warning' }[s] || 'badge-muted'
}

function docBadge(s) {
  return { Disetujui: 'badge-success', Ditolak: 'badge-error', Menunggu: 'badge-muted' }[s] || 'badge-muted'
}

function downloadArsip(row) {
  toast.info(`📥 Mengunduh berkas pengajuan ${row.noRegistrasi}...`)
  setTimeout(() => toast.success(`✅ Berkas ${row.noRegistrasi} berhasil diunduh!`), 1500)
}
</script>

<style scoped>
.filter-bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 16px 20px; }
.mb-4 { margin-bottom: 16px; }
.mb-2 { margin-bottom: 8px; }

.arsip-list { display: flex; flex-direction: column; gap: 12px; }
.arsip-card { padding: 0; overflow: hidden; }

.arsip-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  cursor: pointer;
  transition: background var(--transition-fast);
  gap: 16px;
}
.arsip-header:hover { background: rgba(255,255,255,0.02); }

.arsip-left { display: flex; align-items: center; gap: 16px; flex: 1; min-width: 0; }
.arsip-reg { font-family: monospace; font-size: 0.8rem; color: var(--color-accent); background: rgba(243,156,18,0.1); padding: 4px 10px; border-radius: var(--radius-sm); white-space: nowrap; flex-shrink: 0; }
.arsip-name { font-size: 0.95rem; font-weight: 700; color: var(--text-primary); }
.arsip-layanan { font-size: 0.8rem; color: var(--text-muted); }

.arsip-right { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
.arsip-meta { display: flex; flex-direction: column; gap: 4px; align-items: flex-end; }
.arsip-progress { display: flex; align-items: center; gap: 8px; }

.expand-icon { color: var(--text-muted); transition: transform var(--transition-fast); }
.expand-icon.rotated { transform: rotate(180deg); }

.arsip-detail {
  border-top: 1px solid var(--border-color);
  padding: 20px 24px;
  background: rgba(255,255,255,0.02);
}

.arsip-detail-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}
@media (max-width: 768px) { .arsip-detail-grid { grid-template-columns: repeat(2, 1fr); } }

.detail-label { font-size: 0.75rem; color: var(--text-muted); font-weight: 600; margin-bottom: 2px; }
.detail-val { font-size: 0.875rem; color: var(--text-secondary); }

.arsip-docs { margin-bottom: 16px; }
.docs-grid { display: flex; flex-wrap: wrap; gap: 8px; }
.doc-chip { display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: var(--bg-input); border: 1px solid var(--border-color); border-radius: var(--radius-full); font-size: 0.75rem; color: var(--text-secondary); }
.badge-sm { font-size: 0.6rem; padding: 1px 6px; }

.arsip-actions { display: flex; gap: 10px; }
</style>
