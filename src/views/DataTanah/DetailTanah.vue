<template>
  <div class="detail-tanah">
    <div class="page-header flex-between" style="flex-wrap:wrap; gap:12px">
      <div>
        <RouterLink to="/data-tanah" class="back-link">
          <ChevronLeft :size="16" /> Kembali ke Daftar Tanah
        </RouterLink>
        <h1 class="page-title mt-2">{{ tanah?.noSertifikat }}</h1>
        <p class="page-subtitle">Detail data persil tanah</p>
      </div>
      <span class="badge badge-lg" :class="statusBadge(tanah?.statusHukum)">{{ tanah?.statusHukum }}</span>
    </div>

    <div v-if="!tanah" class="card" style="padding: 60px; text-align: center; color: var(--text-muted)">
      <p>Data tanah tidak ditemukan</p>
    </div>

    <div v-else class="detail-grid">
      <!-- Left Column -->
      <div class="detail-left">
        <!-- Info Sertifikat -->
        <div class="card">
          <h3 class="card-title mb-4">📜 Informasi Sertifikat</h3>
          <div class="info-list">
            <div class="info-row"><span class="info-label">NIB</span><span class="info-val code">{{ tanah.nib }}</span></div>
            <div class="info-row"><span class="info-label">No. Sertifikat</span><span class="info-val code">{{ tanah.noSertifikat }}</span></div>
            <div class="info-row"><span class="info-label">Jenis Hak</span><span class="info-val">{{ tanah.jenisSertifikat }}</span></div>
            <div class="info-row"><span class="info-label">Tanggal Terbit</span><span class="info-val">{{ formatDate(tanah.tanggalTerbit) }}</span></div>
            <div class="info-row" v-if="tanah.tanggalBerakhir">
              <span class="info-label">Berlaku Hingga</span>
              <span class="info-val text-warning">{{ formatDate(tanah.tanggalBerakhir) }}</span>
            </div>
          </div>
        </div>

        <!-- Info Pemilik -->
        <div class="card mt-4">
          <h3 class="card-title mb-4">👤 Data Pemilik</h3>
          <div class="info-list">
            <div class="info-row"><span class="info-label">Nama Pemilik</span><span class="info-val font-semibold" style="color:var(--text-primary)">{{ tanah.namaPemilik }}</span></div>
            <div class="info-row"><span class="info-label">NIK / NPWP</span><span class="info-val code">{{ tanah.nik }}</span></div>
            <div class="info-row"><span class="info-label">Alamat</span><span class="info-val">{{ tanah.alamatPemilik }}</span></div>
          </div>
        </div>

        <!-- Info Tanah -->
        <div class="card mt-4">
          <h3 class="card-title mb-4">🌍 Data Persil Tanah</h3>
          <div class="info-list">
            <div class="info-row"><span class="info-label">Desa/Kelurahan</span><span class="info-val">{{ tanah.lokasiDesa }}</span></div>
            <div class="info-row"><span class="info-label">Kecamatan</span><span class="info-val">{{ tanah.lokasiKecamatan }}</span></div>
            <div class="info-row"><span class="info-label">Kabupaten</span><span class="info-val">{{ tanah.lokasiKabupaten }}</span></div>
            <div class="info-row">
              <span class="info-label">Luas</span>
              <span class="info-val font-semibold" style="color:var(--color-accent); font-size:1.1rem">{{ tanah.luas.toLocaleString('id') }} m²</span>
            </div>
            <div class="info-row"><span class="info-label">Penggunaan</span><span class="info-val"><span class="badge badge-muted">{{ tanah.penggunaan }}</span></span></div>
            <div class="info-row"><span class="info-label">NJOP / m²</span><span class="info-val">Rp {{ tanah.hargaNJOP?.toLocaleString('id') }}</span></div>
            <div class="info-row"><span class="info-label">Estimasi Nilai</span><span class="info-val font-semibold" style="color:var(--color-success)">Rp {{ (tanah.luas * tanah.hargaNJOP)?.toLocaleString('id') }}</span></div>
          </div>
        </div>

        <!-- Riwayat -->
        <div class="card mt-4">
          <h3 class="card-title mb-4">📋 Riwayat Kepemilikan</h3>
          <div class="riwayat-list">
            <div v-for="(r, i) in tanah.riwayat" :key="i" class="riwayat-item">
              <div class="riwayat-dot"></div>
              <div>
                <p class="text-sm font-semibold" style="color:var(--text-primary)">{{ r.kejadian }}</p>
                <p class="text-xs text-muted">{{ formatDate(r.tanggal) }} · oleh {{ r.pelaku }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column: Map -->
      <div class="detail-right">
        <div class="card map-card">
          <h3 class="card-title mb-4">🗺️ Lokasi Persil</h3>
          <div id="detail-map" class="detail-map-container"></div>
          <div class="koordinat-info mt-4">
            <Map :size="14" />
            <span>Koordinat: {{ tanah.koordinat?.[0]?.toFixed(4) }}, {{ tanah.koordinat?.[1]?.toFixed(4) }}</span>
          </div>
        </div>

        <div v-if="tanah.keteranganLain" class="card mt-4">
          <h3 class="card-title mb-3">📌 Keterangan Lain</h3>
          <p class="text-sm" style="color: var(--text-secondary); line-height:1.7">{{ tanah.keteranganLain }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { ChevronLeft, Map } from 'lucide-vue-next'
import { useTanahStore } from '../../stores/tanah'

const route = useRoute()
const tanahStore = useTanahStore()
const tanah = ref(null)

function formatDate(d) {
  if (!d) return '-'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(d))
}

function statusBadge(s) {
  return { 'Bersih': 'badge-success', 'Sengketa': 'badge-error', 'Hak Tanggungan': 'badge-warning' }[s] || 'badge-muted'
}

onMounted(async () => {
  tanah.value = await tanahStore.getTanahById(route.params.id)
  if (!tanah.value) return
  const L = (await import('leaflet')).default
  const map = L.map('detail-map').setView(tanah.value.koordinat || [-6.97, 108.48], 16)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map)
  
  if (tanah.value.bentuk) {
    const polygon = L.polygon(tanah.value.bentuk, {
      color: '#C0392B', weight: 2, fillColor: '#E74C3C', fillOpacity: 0.3
    }).addTo(map)
    map.fitBounds(polygon.getBounds())
  }
  
  if (tanah.value.koordinat) {
    const icon = L.divIcon({
      className: '',
      html: `<div style="background:#C0392B;border:3px solid white;width:16px;height:16px;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.5)"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    })
    L.marker(tanah.value.koordinat, { icon })
      .addTo(map)
      .bindPopup(`<b>${tanah.value.namaPemilik}</b><br>${tanah.value.noSertifikat}`)
      .openPopup()
  }
})
</script>

<style scoped>
.back-link { display: inline-flex; align-items: center; gap: 6px; font-size: 0.85rem; color: var(--text-muted); transition: color var(--transition-fast); }
.back-link:hover { color: var(--color-primary-light); }
.mt-2 { margin-top: 8px; }
.mt-4 { margin-top: 16px; }
.mb-4 { margin-bottom: 16px; }
.mb-3 { margin-bottom: 12px; }
.badge-lg { padding: 8px 18px; font-size: 0.875rem; }

.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
@media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }

.detail-left { display: flex; flex-direction: column; }
.detail-right { display: flex; flex-direction: column; }

.info-list { display: flex; flex-direction: column; gap: 12px; }
.info-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.04); }
.info-row:last-child { border-bottom: none; padding-bottom: 0; }
.info-label { font-size: 0.8rem; color: var(--text-muted); font-weight: 500; flex-shrink: 0; }
.info-val { font-size: 0.875rem; color: var(--text-secondary); text-align: right; }
.info-val.code { font-family: monospace; color: var(--color-accent); background: rgba(243,156,18,0.08); padding: 2px 8px; border-radius: 4px; }

.map-card {}
.detail-map-container { height: 300px; border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-color); }
.koordinat-info { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--text-muted); }

.riwayat-list { display: flex; flex-direction: column; gap: 0; }
.riwayat-item { display: flex; gap: 12px; padding-bottom: 16px; position: relative; }
.riwayat-item:not(:last-child)::before { content: ''; position: absolute; left: 7px; top: 16px; bottom: 0; width: 2px; background: var(--border-color); }
.riwayat-dot { width: 16px; height: 16px; border-radius: 50%; background: var(--color-secondary); border: 2px solid var(--color-accent); flex-shrink: 0; margin-top: 2px; }
</style>
