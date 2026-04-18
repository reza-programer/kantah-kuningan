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
                  <RouterLink to="/pengajuan/tracking" class="btn btn-ghost btn-sm" data-tooltip="Lihat Detail">
                    <Eye :size="14" />
                  </RouterLink>
                  <button class="btn btn-ghost btn-sm" data-tooltip="Ubah Status" @click="openStatusModal(row)" v-if="auth.isAdmin || auth.isPetugas">
                    <Edit :size="14" />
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, Plus, Eye, Edit, RotateCcw } from 'lucide-vue-next'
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

function openStatusModal(row) {}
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
.table-footer { padding: 14px 16px; border-top: 1px solid var(--border-color); }

.select-filter { width: 220px; }

@media (max-width: 768px) {
  .search-wrapper { width: 100%; min-width: 100% !important; }
  .select-filter { width: 100%; flex: 1; min-width: 140px; }
  .filter-bar { padding: 12px; gap: 8px; }
  .btn-ghost { width: 100%; }
}
</style>
