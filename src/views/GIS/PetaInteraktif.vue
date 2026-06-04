<template>
  <div class="gis-page">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Peta Interaktif GIS</h1>
        <p class="page-subtitle">Visualisasi persil tanah di Kabupaten Kuningan</p>
      </div>
      <div class="flex gap-2">
        <button
          v-for="f in filters"
          :key="f.val"
          class="btn btn-ghost btn-sm"
          :class="{ 'btn-active': activeFilter === f.val }"
          @click="setFilter(f.val)"
        >
          <span class="legend-dot" :style="{ background: f.color }"></span>
          {{ f.label }}
        </button>
        <button class="btn btn-ghost btn-sm" @click="setFilter('')" :class="{ 'btn-active': activeFilter === '' }">
          Semua
        </button>
      </div>
    </div>

    <!-- Map Container -->
    <div class="gis-layout">
      <div class="gis-sidebar-panel">
        <div class="panel-header">
          <h4>Daftar Persil</h4>
          <span class="badge badge-muted">{{ visibleParcels.length }}</span>
        </div>
        <div class="panel-search">
          <input v-model="panelSearch" type="text" class="form-control" placeholder="Cari nama pemilik..." style="font-size:0.8rem; padding: 8px 12px" />
        </div>
        <div class="parcel-list">
          <div
            v-for="p in visibleParcels"
            :key="p.id"
            class="parcel-item"
            :class="{ selected: selectedParcel?.id === p.id }"
            @click="selectParcel(p)"
          >
            <div class="parcel-status-dot" :style="{ background: statusColor(p.statusHukum) }"></div>
            <div class="parcel-info">
              <p class="parcel-name">{{ p.namaPemilik }}</p>
              <p class="parcel-meta">{{ p.lokasiDesa }} · {{ p.luas }}m²</p>
            </div>
            <span class="badge badge-sm" :class="statusBadge(p.statusHukum)">{{ p.statusHukum }}</span>
          </div>
        </div>
      </div>

      <div class="map-wrapper">
        <div id="gis-map"></div>

        <!-- Layer Control -->
        <div class="map-layer-control">
          <button @click="toggleSatellite" class="layer-btn" :class="{ active: satelliteMode }">
            <Layers :size="16" />
            {{ satelliteMode ? 'Peta Standar' : 'Satelit' }}
          </button>
        </div>

        <!-- Selected Detail Panel -->
        <Transition name="slide-down">
          <div v-if="selectedParcel" class="map-detail-panel">
            <div class="detail-panel-header">
              <h4>{{ selectedParcel.namaPemilik }}</h4>
              <button class="close-btn" @click="selectedParcel = null">✕</button>
            </div>
            <div class="detail-panel-body">
              <div class="detail-row"><span>No. Sertifikat</span><span class="code-sm">{{ selectedParcel.noSertifikat }}</span></div>
              <div class="detail-row"><span>Jenis Hak</span><span>{{ selectedParcel.jenisSertifikat.match(/\(([^)]+)\)/)?.[1] }}</span></div>
              <div class="detail-row"><span>Lokasi</span><span>{{ selectedParcel.lokasiDesa }}</span></div>
              <div class="detail-row"><span>Luas</span><span class="font-semibold" style="color:var(--color-accent)">{{ selectedParcel.luas.toLocaleString() }} m²</span></div>
              <div class="detail-row"><span>Status</span><span class="badge" :class="statusBadge(selectedParcel.statusHukum)" style="font-size:0.7rem">{{ selectedParcel.statusHukum }}</span></div>
            </div>
            <RouterLink :to="`/data-tanah/${selectedParcel.id}`" class="btn btn-primary btn-sm w-full" style="justify-content:center;margin-top:12px">
              Lihat Detail Lengkap →
            </RouterLink>
          </div>
        </Transition>
      </div>
    </div>

    <!-- Legend -->
    <div class="gis-legend">
      <h5>Keterangan</h5>
      <div class="legend-items">
        <div v-for="f in filters" :key="f.val" class="legend-item">
          <span class="legend-dot" :style="{ background: f.color }"></span>
          <span>{{ f.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { Layers } from 'lucide-vue-next'
import { useTanahStore } from '../../stores/tanah'

const tanahStore = useTanahStore()

const selectedParcel = ref(null)
const activeFilter = ref('')
const panelSearch = ref('')
const satelliteMode = ref(false)
let mapInstance = null
let markersLayer = null
let tileLayer = null

const statusColorMap = { 'Bersih': '#27AE60', 'Sengketa': '#E74C3C', 'Hak Tanggungan': '#F39C12' }

const filters = [
  { label: 'Bersih', val: 'Bersih', color: '#27AE60' },
  { label: 'Sengketa', val: 'Sengketa', color: '#E74C3C' },
  { label: 'Hak Tanggungan', val: 'Hak Tanggungan', color: '#F39C12' },
]

function statusColor(s) { return statusColorMap[s] || '#A8B8D0' }
function statusBadge(s) {
  return { 'Bersih': 'badge-success', 'Sengketa': 'badge-error', 'Hak Tanggungan': 'badge-warning' }[s] || 'badge-muted'
}

const visibleParcels = computed(() => {
  return tanahStore.tanahData.filter(p => {
    const matchFilter = !activeFilter.value || p.statusHukum === activeFilter.value
    const q = panelSearch.value.toLowerCase()
    const matchSearch = !q || p.namaPemilik.toLowerCase().includes(q) || p.lokasiDesa.toLowerCase().includes(q)
    return matchFilter && matchSearch
  })
})

function setFilter(val) {
  activeFilter.value = val
  refreshMarkers()
}

function selectParcel(p) {
  selectedParcel.value = p
  if (mapInstance && p.koordinat) {
    mapInstance.setView(p.koordinat, 17)
  }
}

async function initMap() {
  const L = (await import('leaflet')).default
  mapInstance = L.map('gis-map').setView([-6.974, 108.478], 12)
  
  tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(mapInstance)

  markersLayer = L.layerGroup().addTo(mapInstance)
  refreshMarkers(L)
}

function refreshMarkersWithL(L) {
  if (!markersLayer) return
  markersLayer.clearLayers()

  const data = visibleParcels.value
  data.forEach(t => {
    if (!t.koordinat) return
    const color = statusColor(t.statusHukum)
    const icon = L.divIcon({
      className: '',
      html: `<div style="background:${color};border:3px solid white;width:20px;height:20px;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,0.4);cursor:pointer;transition:transform 0.2s" onmouseover="this.style.transform='scale(1.3)'" onmouseout="this.style.transform='scale(1)'"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    })

    const marker = L.marker(t.koordinat, { icon }).addTo(markersLayer)
    marker.on('click', () => selectParcel(t))

    if (t.bentuk) {
      L.polygon(t.bentuk, {
        color, weight: 2, fillColor: color, fillOpacity: 0.2, dashArray: t.statusHukum === 'Sengketa' ? '5,5' : null
      }).addTo(markersLayer).on('click', () => selectParcel(t))
    }
  })
}

let leafletRef = null

async function refreshMarkers() {
  if (!leafletRef) {
    const L = (await import('leaflet')).default
    leafletRef = L
  }
  refreshMarkersWithL(leafletRef)
}

async function toggleSatellite() {
  if (!mapInstance || !leafletRef) return
  const L = leafletRef
  satelliteMode.value = !satelliteMode.value
  if (tileLayer) mapInstance.removeLayer(tileLayer)
  
  const url = satelliteMode.value
    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
  
  tileLayer = L.tileLayer(url, { attribution: satelliteMode.value ? '© Esri' : '© OpenStreetMap' }).addTo(mapInstance)
}

onMounted(async () => {
  await tanahStore.fetchTanah()
  const L = (await import('leaflet')).default
  leafletRef = L
  mapInstance = L.map('gis-map').setView([-6.974, 108.478], 12)
  tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
  }).addTo(mapInstance)
  markersLayer = L.layerGroup().addTo(mapInstance)
  refreshMarkersWithL(L)
})

watch(panelSearch, refreshMarkers)
</script>

<style scoped>
.gis-page {}

.gis-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
  margin-bottom: 16px;
  height: 580px;
}

@media (max-width: 768px) {
  .gis-layout { grid-template-columns: 1fr; height: auto; }
}

/* Sidebar Panel */
.gis-sidebar-panel {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--text-primary);
}

.panel-search { padding: 10px 12px; border-bottom: 1px solid var(--border-color); }

.parcel-list { flex: 1; overflow-y: auto; }
.parcel-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255,255,255,0.03);
  transition: background var(--transition-fast);
}
.parcel-item:hover { background: rgba(255,255,255,0.04); }
.parcel-item.selected { background: var(--color-primary-glass); border-left: 3px solid var(--color-primary); }
.parcel-status-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.parcel-info { flex: 1; min-width: 0; }
.parcel-name { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.parcel-meta { font-size: 0.7rem; color: var(--text-muted); }
.badge-sm { font-size: 0.65rem; padding: 2px 6px; }

/* Map */
.map-wrapper { position: relative; border-radius: var(--radius-lg); overflow: hidden; border: 1px solid var(--border-color); }
#gis-map { width: 100%; height: 100%; min-height: 580px; background: var(--bg-surface); }

.map-layer-control { position: absolute; top: 16px; right: 16px; z-index: 10; }
.layer-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-primary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-md);
  transition: all var(--transition-fast);
}
.layer-btn:hover, .layer-btn.active { background: var(--color-primary); border-color: var(--color-primary); color: white; }

.map-detail-panel {
  position: absolute;
  bottom: 16px;
  left: 16px;
  width: 280px;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-xl);
  z-index: 10;
}

.detail-panel-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.detail-panel-header h4 { font-size: 0.9rem; font-weight: 700; color: var(--text-primary); }
.close-btn { color: var(--text-muted); font-size: 0.8rem; padding: 4px 8px; border-radius: var(--radius-sm); }
.close-btn:hover { color: var(--color-error); }
.detail-panel-body { display: flex; flex-direction: column; gap: 8px; }
.detail-row { display: flex; justify-content: space-between; font-size: 0.8rem; }
.detail-row span:first-child { color: var(--text-muted); }
.detail-row span:last-child { color: var(--text-secondary); font-weight: 500; }
.code-sm { font-family: monospace; font-size: 0.72rem; color: var(--color-accent); }

/* Legend */
.gis-legend {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 14px 20px;
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}
.gis-legend h5 { font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
.legend-items { display: flex; gap: 20px; flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: var(--text-secondary); }
.legend-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }

.btn-active { background: var(--color-primary-glass) !important; border-color: var(--color-primary) !important; color: var(--color-primary-light) !important; }
</style>
