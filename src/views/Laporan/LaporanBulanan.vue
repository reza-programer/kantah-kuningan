<template>
  <div class="laporan-page">
    <div class="page-header flex-between" style="flex-wrap:wrap; gap: 12px">
      <div>
        <h1 class="page-title">Laporan & Monitoring</h1>
        <p class="page-subtitle">Rekapitulasi dan analisis data pengajuan pertanahan</p>
      </div>
      <div class="flex gap-3">
        <button class="btn btn-secondary" @click="exportPDF">
          <FileDown :size="18" /> Export PDF
        </button>
        <button class="btn btn-success" @click="exportExcel">
          <Table2 :size="18" /> Export Excel
        </button>
      </div>
    </div>

    <!-- Filter Laporan -->
    <div class="card laporan-filter mb-6">
      <div class="filter-group">
        <label class="form-label">Bulan</label>
        <select v-model="filterBulan" class="form-control" style="width: 160px">
          <option v-for="(b, i) in bulanList" :key="i" :value="i + 1">{{ b }}</option>
        </select>
      </div>
      <div class="filter-group">
        <label class="form-label">Tahun</label>
        <select v-model="filterTahun" class="form-control" style="width: 120px">
          <option v-for="y in tahunList" :key="y">{{ y }}</option>
        </select>
      </div>
      <button class="btn btn-primary" @click="generateLaporan">
        <RefreshCw :size="16" /> Generate Laporan
      </button>
    </div>

    <!-- Summary Stats -->
    <div id="laporan-content">
      <div class="laporan-header-print mb-6">
        <h2>LAPORAN BULANAN — {{ bulanList[filterBulan - 1] }} {{ filterTahun }}</h2>
        <p>Kantor Pertanahan Kabupaten Kuningan</p>
      </div>

      <div class="grid-4 mb-6">
        <div class="stat-card primary" v-for="s in summaryStats" :key="s.label">
          <div class="stat-icon" :style="{ background: s.bg }">
            <component :is="s.icon" :size="20" :color="s.color" />
          </div>
          <div class="stat-value" style="margin-top: 12px">{{ s.val }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid-2 mb-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📊 Tren 12 Bulan Terakhir</h3>
          </div>
          <Line :data="lineData" :options="lineOptions" class="chart-canvas" />
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🍕 Per Jenis Layanan</h3>
          </div>
          <div style="display:flex; justify-content:center; padding-top: 10px">
            <Pie :data="pieData" :options="pieOptions" style="max-height: 220px" />
          </div>
          <div class="pie-legend mt-4">
            <div v-for="(l, i) in pieData.labels" :key="i" class="pie-legend-item">
              <span class="pie-dot" :style="{ background: pieColors[i] }"></span>
              <span>{{ l }}</span>
              <span class="font-semibold ml-auto" style="color: var(--text-primary)">{{ pieData.datasets[0].data[i] }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Per Kecamatan Chart -->
      <div class="card mb-6">
        <div class="card-header">
          <h3 class="card-title">🏘️ Pengajuan per Kecamatan</h3>
        </div>
        <Bar :data="kecData" :options="kecOptions" style="max-height: 280px" />
      </div>

      <!-- Tabel Rekapitulasi -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📋 Tabel Rekapitulasi</h3>
        </div>
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>No.</th>
                <th>Jenis Layanan</th>
                <th>Total Pengajuan</th>
                <th>Selesai</th>
                <th>Ditolak</th>
                <th>Sedang Proses</th>
                <th>Persentase Selesai</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, i) in rekapData" :key="i">
                <td class="text-muted text-sm">{{ i + 1 }}</td>
                <td class="font-semibold" style="font-size: 0.875rem">{{ row.layanan }}</td>
                <td><span class="badge badge-muted">{{ row.total }}</span></td>
                <td><span class="badge badge-success">{{ row.selesai }}</span></td>
                <td><span class="badge badge-error">{{ row.ditolak }}</span></td>
                <td><span class="badge badge-warning">{{ row.proses }}</span></td>
                <td>
                  <div class="flex gap-2" style="align-items: center">
                    <div class="progress-bar" style="flex:1; height: 6px">
                      <div class="progress-fill" :style="{ width: row.pct + '%' }"></div>
                    </div>
                    <span class="text-xs text-muted">{{ row.pct }}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr style="background: rgba(255,255,255,0.04); font-weight:700">
                <td colspan="2" style="padding:12px 16px; font-size:0.875rem; color:var(--text-primary)">TOTAL</td>
                <td style="padding:12px 16px"><span class="badge badge-muted">{{ totalRekap.total }}</span></td>
                <td style="padding:12px 16px"><span class="badge badge-success">{{ totalRekap.selesai }}</span></td>
                <td style="padding:12px 16px"><span class="badge badge-error">{{ totalRekap.ditolak }}</span></td>
                <td style="padding:12px 16px"><span class="badge badge-warning">{{ totalRekap.proses }}</span></td>
                <td style="padding:12px 16px; color:var(--color-success); font-size:0.85rem">{{ totalRekap.pct }}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { FileDown, RefreshCw } from 'lucide-vue-next'
import { Bar, Line, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js'
import { FileText, CheckCircle, Clock, XCircle } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { statistikBulanan, statistikLayanan } from '../../data/pengajuan'

const Table2 = { template: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>` }

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const toast = useToast()
const filterBulan = ref(new Date().getMonth() + 1)
const filterTahun = ref(new Date().getFullYear())

const bulanList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const tahunList = [2023, 2024, 2025, 2026]

const summaryStats = [
  { label: 'Total Pengajuan', val: 95, icon: FileText, bg: 'rgba(192,57,43,0.2)', color: '#E74C3C' },
  { label: 'Selesai', val: 87, icon: CheckCircle, bg: 'rgba(39,174,96,0.2)', color: '#27AE60' },
  { label: 'Sedang Diproses', val: 6, icon: Clock, bg: 'rgba(243,156,18,0.2)', color: '#F39C12' },
  { label: 'Ditolak', val: 2, icon: XCircle, bg: 'rgba(41,128,185,0.2)', color: '#2980B9' },
]

// Line Chart
const lineData = {
  labels: statistikBulanan.labels,
  datasets: [
    {
      label: 'Pengajuan',
      data: statistikBulanan.pengajuan,
      borderColor: '#C0392B',
      backgroundColor: 'rgba(192,57,43,0.1)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#C0392B',
    },
    {
      label: 'Selesai',
      data: statistikBulanan.selesai,
      borderColor: '#27AE60',
      backgroundColor: 'rgba(39,174,96,0.08)',
      borderWidth: 2,
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#27AE60',
    },
  ],
}

const lineOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { labels: { color: '#A8B8D0', font: { size: 12 } } },
    tooltip: { backgroundColor: '#111E35', titleColor: '#F0F4FC', bodyColor: '#A8B8D0' },
  },
  scales: {
    x: { ticks: { color: '#637EA0' }, grid: { color: 'rgba(255,255,255,0.04)' } },
    y: { ticks: { color: '#637EA0' }, grid: { color: 'rgba(255,255,255,0.06)' } },
  },
}

// Pie Chart
const pieColors = ['#C0392B', '#2980B9', '#27AE60', '#F39C12', '#8E44AD', '#1ABC9C']
const pieData = {
  labels: statistikLayanan.labels,
  datasets: [{
    data: statistikLayanan.data,
    backgroundColor: pieColors.map(c => c + 'CC'),
    borderColor: pieColors,
    borderWidth: 2,
    hoverOffset: 10,
  }],
}

const pieOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#111E35', titleColor: '#F0F4FC', bodyColor: '#A8B8D0' },
  },
}

// Bar per Kecamatan
const kecData = {
  labels: ['Kuningan', 'Cigugur', 'Cilimus', 'Luragung', 'Cipari', 'Ciawigebang', 'Lebakwangi', 'Maleber'],
  datasets: [{
    label: 'Jumlah Pengajuan',
    data: [32, 18, 14, 11, 9, 8, 7, 5],
    backgroundColor: 'rgba(26, 58, 92, 0.8)',
    borderColor: '#2C5282',
    borderWidth: 1,
    borderRadius: 6,
  }],
}

const kecOptions = {
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#111E35', titleColor: '#F0F4FC', bodyColor: '#A8B8D0' },
  },
  scales: {
    x: { ticks: { color: '#637EA0' }, grid: { display: false } },
    y: { ticks: { color: '#637EA0' }, grid: { color: 'rgba(255,255,255,0.06)' } },
  },
}

// Rekap Table
const rekapData = [
  { layanan: 'Pendaftaran Tanah (PTSL)', total: 145, selesai: 132, ditolak: 6, proses: 7, pct: 91 },
  { layanan: 'Peralihan Hak (Balik Nama)', total: 98, selesai: 85, ditolak: 8, proses: 5, pct: 87 },
  { layanan: 'Pemecahan Sertifikat', total: 67, selesai: 58, ditolak: 5, proses: 4, pct: 87 },
  { layanan: 'Pengecekan Sertifikat', total: 112, selesai: 110, ditolak: 1, proses: 1, pct: 98 },
  { layanan: 'Roya', total: 43, selesai: 38, ditolak: 4, proses: 1, pct: 88 },
  { layanan: 'Lainnya', total: 35, selesai: 28, ditolak: 4, proses: 3, pct: 80 },
]

const totalRekap = computed(() => ({
  total: rekapData.reduce((a, r) => a + r.total, 0),
  selesai: rekapData.reduce((a, r) => a + r.selesai, 0),
  ditolak: rekapData.reduce((a, r) => a + r.ditolak, 0),
  proses: rekapData.reduce((a, r) => a + r.proses, 0),
  pct: Math.round(rekapData.reduce((a, r) => a + r.selesai, 0) / rekapData.reduce((a, r) => a + r.total, 0) * 100),
}))

function generateLaporan() {
  toast.info(`Memuat laporan ${bulanList[filterBulan.value - 1]} ${filterTahun.value}...`)
  setTimeout(() => toast.success('Laporan berhasil diperbarui!'), 800)
}

async function exportPDF() {
  toast.info('🖨️ Mempersiapkan export PDF...')
  try {
    const { default: jsPDF } = await import('jspdf')
    const { default: html2canvas } = await import('html2canvas')
    const el = document.getElementById('laporan-content')
    const canvas = await html2canvas(el, { scale: 1.5, backgroundColor: '#0B1426', useCORS: true })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
    pdf.save(`Laporan-SIMTAH-${bulanList[filterBulan.value - 1]}-${filterTahun.value}.pdf`)
    toast.success('✅ PDF berhasil didownload!')
  } catch (e) {
    toast.error('Gagal export PDF: ' + e.message)
  }
}

async function exportExcel() {
  toast.info('📊 Mempersiapkan export Excel...')
  try {
    const XLSX = await import('xlsx')
    const wsData = [
      ['Jenis Layanan', 'Total', 'Selesai', 'Ditolak', 'Proses', '% Selesai'],
      ...rekapData.map(r => [r.layanan, r.total, r.selesai, r.ditolak, r.proses, r.pct + '%']),
      ['TOTAL', totalRekap.value.total, totalRekap.value.selesai, totalRekap.value.ditolak, totalRekap.value.proses, totalRekap.value.pct + '%'],
    ]
    const ws = XLSX.utils.aoa_to_sheet(wsData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Laporan')
    XLSX.writeFile(wb, `Laporan-SIMTAH-${bulanList[filterBulan.value - 1]}-${filterTahun.value}.xlsx`)
    toast.success('✅ Excel berhasil didownload!')
  } catch (e) {
    toast.error('Gagal export Excel: ' + e.message)
  }
}
</script>

<style scoped>
.mb-6 { margin-bottom: 24px; }
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
.ml-auto { margin-left: auto; }

.laporan-filter { display: flex; align-items: flex-end; gap: 16px; padding: 20px 24px; flex-wrap: wrap; }
.filter-group { display: flex; flex-direction: column; gap: 6px; }

.laporan-header-print { display: none; }

.stat-card { padding: 20px; }
.stat-icon { width: 40px; height: 40px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
.stat-value { font-family: 'Poppins', sans-serif; font-size: 2rem; font-weight: 800; color: var(--text-primary); line-height: 1; }
.stat-label { font-size: 0.78rem; color: var(--text-muted); margin-top: 4px; font-weight: 500; }

.chart-canvas { max-height: 240px; }

.pie-legend { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.pie-legend-item { display: flex; align-items: center; gap: 10px; font-size: 0.8rem; color: var(--text-secondary); }
.pie-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }

@media print {
  .laporan-header-print { display: block; text-align: center; margin-bottom: 24px; }
}
</style>
