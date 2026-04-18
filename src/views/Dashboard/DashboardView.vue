<template>
  <div class="dashboard">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Selamat datang, {{ auth.currentUser?.nama }} — {{ today }}</p>
      </div>
      <RouterLink to="/pengajuan/baru" class="btn btn-primary">
        <Plus :size="18" />
        Ajukan Sertifikat
      </RouterLink>
    </div>

    <!-- Stat Cards -->
    <div class="grid-4" style="margin-bottom: 24px">
      <div class="stat-card primary" v-for="stat in stats" :key="stat.label">
        <div class="stat-top">
          <div class="stat-icon" :style="{ background: stat.iconBg }">
            <component :is="stat.icon" :size="22" :color="stat.iconColor" />
          </div>
        </div>
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
        <div class="progress-bar" style="margin-top: 12px">
          <div class="progress-fill" :style="{ width: stat.progres + '%', background: stat.progressColor }"></div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid-2" style="margin-bottom: 24px">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📊 Pengajuan per Bulan</h3>
          <span class="badge badge-info">2025</span>
        </div>
        <Bar :data="barData" :options="barOptions" class="chart-canvas" />
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🍩 Status Pengajuan</h3>
          <span class="badge badge-muted">Live</span>
        </div>
        <div class="donut-wrapper">
          <Doughnut :data="donutData" :options="donutOptions" class="chart-canvas-sm" />
          <div class="donut-legend">
            <div v-for="(item, i) in donutLegend" :key="i" class="legend-item">
              <span class="legend-dot" :style="{ background: item.color }"></span>
              <span class="legend-label">{{ item.label }}</span>
              <span class="legend-val">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Layanan Populer -->
    <div class="card" style="margin-bottom: 24px">
      <div class="card-header">
        <h3 class="card-title">🏆 Layanan Paling Banyak Diajukan</h3>
      </div>
      <div class="service-bars">
        <div v-for="(item, i) in layananPopuler" :key="i" class="service-bar-item">
          <div class="service-bar-label">
            <span>{{ item.label }}</span>
            <span class="font-semibold" style="color: var(--text-primary)">{{ item.value }}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: (item.value / maxLayanan * 100) + '%', background: item.color }"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pengajuan Terbaru -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">📋 Pengajuan Terbaru</h3>
        <RouterLink to="/pengajuan/daftar" class="btn btn-ghost btn-sm">Lihat Semua →</RouterLink>
      </div>
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>No. Registrasi</th>
              <th>Pemohon</th>
              <th>Jenis Layanan</th>
              <th>Tanggal</th>
              <th>Status</th>
              <th>Progres</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in recentPengajuan" :key="row.id">
              <td>
                <span class="mono-text">{{ row.noRegistrasi }}</span>
              </td>
              <td>
                <div class="flex gap-2" style="align-items:center">
                  <div class="mini-avatar">{{ row.namaPemohon[0] }}</div>
                  <span>{{ row.namaPemohon }}</span>
                </div>
              </td>
              <td class="text-muted text-sm">{{ row.jenisPelayanan }}</td>
              <td class="text-muted text-sm">{{ formatDate(row.tanggalPengajuan) }}</td>
              <td>
                <span class="badge" :class="statusBadge(row.statusTerakhir)">{{ row.statusTerakhir }}</span>
              </td>
              <td style="width: 120px">
                <div class="flex gap-2" style="align-items:center">
                  <div class="progress-bar" style="flex:1; height:6px">
                    <div class="progress-fill" :style="{ width: row.progres + '%' }"></div>
                  </div>
                  <span class="text-xs text-muted">{{ row.progres }}%</span>
                </div>
              </td>
              <td>
                <RouterLink :to="`/pengajuan/tracking`" class="btn btn-ghost btn-sm">
                  <Eye :size="14" />
                  Detail
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  FileText, CheckCircle, Clock, XCircle, Plus, Eye,
  TrendingUp, TrendingDown
} from 'lucide-vue-next'
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend, PointElement, LineElement
} from 'chart.js'
import { useAuthStore } from '../../stores/auth'
import { usePengajuanStore } from '../../stores/pengajuan'
import { statistikBulanan, statistikLayanan } from '../../data/pengajuan'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend, PointElement, LineElement)

const auth = useAuthStore()
const pengajuan = usePengajuanStore()

const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())

const stats = computed(() => [
  {
    label: 'Total Pengajuan',
    value: pengajuan.totalPengajuan,
    icon: FileText,
    iconBg: 'rgba(192,57,43,0.2)',
    iconColor: '#E74C3C',
    trend: '+12%',
    trendClass: 'trend-up',
    progres: 75,
    progressColor: 'linear-gradient(90deg, #C0392B, #E74C3C)',
  },
  {
    label: 'Sedang Diproses',
    value: pengajuan.totalDiproses,
    icon: Clock,
    iconBg: 'rgba(243,156,18,0.2)',
    iconColor: '#F39C12',
    trend: '+5%',
    trendClass: 'trend-up',
    progres: 45,
    progressColor: 'linear-gradient(90deg, #E67E22, #F39C12)',
  },
  {
    label: 'Selesai Bulan Ini',
    value: pengajuan.totalSelesai,
    icon: CheckCircle,
    iconBg: 'rgba(39,174,96,0.2)',
    iconColor: '#27AE60',
    trend: '+18%',
    trendClass: 'trend-up',
    progres: 60,
    progressColor: 'linear-gradient(90deg, #27AE60, #1DB954)',
  },
  {
    label: 'Ditolak',
    value: pengajuan.totalDitolak,
    icon: XCircle,
    iconBg: 'rgba(41,128,185,0.2)',
    iconColor: '#2980B9',
    trend: '-8%',
    trendClass: 'trend-down',
    progres: 20,
    progressColor: 'linear-gradient(90deg, #2980B9, #5DADE2)',
  },
])

const recentPengajuan = computed(() => pengajuan.daftarPengajuan.slice(0, 5))

// Bar Chart
const barData = {
  labels: statistikBulanan.labels,
  datasets: [
    {
      label: 'Pengajuan',
      data: statistikBulanan.pengajuan,
      backgroundColor: 'rgba(192,57,43,0.7)',
      borderColor: '#C0392B',
      borderWidth: 1,
      borderRadius: 6,
    },
    {
      label: 'Selesai',
      data: statistikBulanan.selesai,
      backgroundColor: 'rgba(39,174,96,0.7)',
      borderColor: '#27AE60',
      borderWidth: 1,
      borderRadius: 6,
    },
  ],
}

const barOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { labels: { color: '#A8B8D0', font: { size: 12 } } },
    tooltip: { backgroundColor: '#111E35', titleColor: '#F0F4FC', bodyColor: '#A8B8D0', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 },
  },
  scales: {
    x: { ticks: { color: '#637EA0' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: '#637EA0' }, grid: { color: 'rgba(255,255,255,0.06)' } },
  },
}

// Donut Chart
const donutData = {
  labels: ['Diproses', 'Selesai', 'Ditolak'],
  datasets: [{
    data: [pengajuan.totalDiproses, pengajuan.totalSelesai, pengajuan.totalDitolak],
    backgroundColor: ['rgba(243,156,18,0.8)', 'rgba(39,174,96,0.8)', 'rgba(231,76,60,0.8)'],
    borderColor: ['#E67E22', '#27AE60', '#E74C3C'],
    borderWidth: 2,
    hoverOffset: 8,
  }],
}

const donutOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#111E35', titleColor: '#F0F4FC', bodyColor: '#A8B8D0', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 },
  },
  cutout: '70%',
}

const donutLegend = computed(() => [
  { label: 'Diproses', value: pengajuan.totalDiproses, color: '#F39C12' },
  { label: 'Selesai', value: pengajuan.totalSelesai, color: '#27AE60' },
  { label: 'Ditolak', value: pengajuan.totalDitolak, color: '#E74C3C' },
])

const layananPopuler = statistikLayanan.labels.map((l, i) => ({
  label: l,
  value: statistikLayanan.data[i],
  color: ['#C0392B', '#2980B9', '#27AE60', '#F39C12', '#8E44AD', '#1ABC9C'][i],
})).sort((a, b) => b.value - a.value)

const maxLayanan = Math.max(...layananPopuler.map(l => l.value))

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
</script>

<style scoped>
.stat-card { padding: 22px; }
.stat-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
.stat-icon { width: 48px; height: 48px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; }
.stat-value { font-family: 'Poppins', sans-serif; font-size: 2rem; font-weight: 800; color: var(--text-primary); line-height: 1; }
.stat-label { font-size: 0.8rem; color: var(--text-muted); margin-top: 4px; font-weight: 500; }
.stat-trend { font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: var(--radius-full); }
.trend-up { background: var(--color-success-light); color: var(--color-success); }
.trend-down { background: var(--color-error-light); color: var(--color-error); }

.chart-canvas { max-height: 240px; }
.chart-canvas-sm { max-height: 180px; max-width: 180px; }

.donut-wrapper { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.donut-legend { display: flex; flex-direction: column; gap: 12px; flex: 1; }
.legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.85rem; }
.legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.legend-label { flex: 1; color: var(--text-secondary); }
.legend-val { font-weight: 700; color: var(--text-primary); }

.service-bars { display: flex; flex-direction: column; gap: 14px; }
.service-bar-item { display: flex; flex-direction: column; gap: 6px; }
.service-bar-label { display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary); }

.mono-text { font-family: monospace; font-size: 0.8rem; color: var(--color-accent); }
.mini-avatar {
  width: 28px; height: 28px; border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex; align-items: center; justify-content: center;
  font-size: 0.7rem; font-weight: 700; color: white; flex-shrink: 0;
}
</style>
