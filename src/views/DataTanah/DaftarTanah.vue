<template>
  <div class="data-tanah">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Data Tanah</h1>
        <p class="page-subtitle">Database persil tanah di Kabupaten Kuningan</p>
      </div>
    </div>

    <!-- Filter -->
    <div class="card filter-bar">
      <div class="search-wrapper" style="flex:1; min-width: 200px">
        <Search :size="16" class="search-icon" />
        <input v-model="search" type="text" class="form-control search-input" placeholder="Cari NIB, nama pemilik, lokasi..." />
      </div>
      <select v-model="filterStatus" class="form-control" style="width: 180px">
        <option value="">Semua Status Hukum</option>
        <option v-for="s in statusList" :key="s">{{ s }}</option>
      </select>
      <select v-model="filterKec" class="form-control" style="width: 200px">
        <option value="">Semua Kecamatan</option>
        <option v-for="k in kecList" :key="k">{{ k }}</option>
      </select>
      <button class="btn btn-ghost" @click="() => { search = ''; filterStatus = ''; filterKec = '' }">
        <RotateCcw :size="16" />
      </button>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>NIB</th>
              <th class="hide-mobile">No. Sertifikat</th>
              <th>Nama Pemilik</th>
              <th class="hide-mobile">Jenis Hak</th>
              <th class="hide-mobile">Lokasi</th>
              <th class="hide-mobile">Luas</th>
              <th>Status Hukum</th>
              <th class="hide-mobile">Penggunaan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filtered.length === 0">
              <td colspan="9" style="text-align:center; padding: 48px; color: var(--text-muted)">Tidak ada data yang sesuai</td>
            </tr>
            <tr v-for="row in filtered" :key="row.id">
              <td><span class="code-text">{{ row.nib }}</span></td>
              <td><span class="code-text small hide-mobile">{{ row.noSertifikat }}</span></td>
              <td>
                <div>
                  <p style="font-size:0.875rem; color:var(--text-primary); font-weight:500">{{ row.namaPemilik }}</p>
                  <p style="font-size:0.75rem; color:var(--text-muted)">{{ row.nik }}</p>
                </div>
              </td>
              <td class="hide-mobile">
                <span class="badge badge-secondary text-xs" style="font-size:0.7rem">
                  {{ row.jenisSertifikat.match(/\(([^)]+)\)/)?.[1] || row.jenisSertifikat }}
                </span>
              </td>
              <td class="hide-mobile">
                <p class="text-sm" style="color:var(--text-secondary)">{{ row.lokasiDesa }}</p>
                <p class="text-xs text-muted">{{ row.lokasiKecamatan }}</p>
              </td>
              <td class="hide-mobile">
                <span style="font-weight:700;color:var(--text-primary)">{{ row.luas.toLocaleString('id') }}</span>
                <span class="text-xs text-muted"> m²</span>
              </td>
              <td><span class="badge" :class="statusBadge(row.statusHukum)">{{ row.statusHukum }}</span></td>
              <td class="hide-mobile"><span class="badge badge-muted">{{ row.penggunaan }}</span></td>
              <td>
                <RouterLink :to="`/data-tanah/${row.id}`" class="btn btn-ghost btn-sm">
                  <Eye :size="14" /> Detail
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="padding: 14px 16px; border-top: 1px solid var(--border-color)">
        <span class="text-sm text-muted">Total: {{ filtered.length }} persil tanah</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, Eye, RotateCcw } from 'lucide-vue-next'
import { useTanahStore } from '../../stores/tanah'

const tanahStore = useTanahStore()

const search = ref('')
const filterStatus = ref('')
const filterKec = ref('')

const statusList = ['Bersih', 'Sengketa', 'Hak Tanggungan']
const kecList = computed(() => [...new Set(tanahStore.tanahData.map(t => t.lokasiKecamatan))])

const filtered = computed(() => {
  return tanahStore.tanahData.filter(t => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || t.nib.toLowerCase().includes(q) || t.namaPemilik.toLowerCase().includes(q) || t.lokasiDesa.toLowerCase().includes(q) || t.noSertifikat.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || t.statusHukum === filterStatus.value
    const matchKec = !filterKec.value || t.lokasiKecamatan === filterKec.value
    return matchSearch && matchStatus && matchKec
  })
})

function statusBadge(s) {
  return { 'Bersih': 'badge-success', 'Sengketa': 'badge-error', 'Hak Tanggungan': 'badge-warning' }[s] || 'badge-muted'
}

onMounted(() => {
  tanahStore.fetchTanah()
})
</script>

<style scoped>
.filter-bar { display: flex; gap: 12px; align-items: center; margin-bottom: 20px; flex-wrap: wrap; padding: 16px 20px; }
.code-text { font-family: monospace; font-size: 0.78rem; color: var(--color-accent); background: rgba(243,156,18,0.08); padding: 3px 8px; border-radius: 4px; white-space: nowrap; }
.code-text.small { font-size: 0.72rem; color: var(--text-muted); background: var(--bg-input); }
</style>
