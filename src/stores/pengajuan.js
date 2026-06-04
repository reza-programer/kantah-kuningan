import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const usePengajuanStore = defineStore('pengajuan', () => {
  const daftarPengajuan = ref([])
  const isLoading = ref(false)

  // Computed properties for dashboard stats
  const totalPengajuan = computed(() => daftarPengajuan.value.length)
  const totalSelesai = computed(() => daftarPengajuan.value.filter(p => p.statusTerakhir === 'Selesai').length)
  const totalDiproses = computed(() => daftarPengajuan.value.filter(p => !['Selesai', 'Ditolak'].includes(p.statusTerakhir)).length)
  const totalDitolak = computed(() => daftarPengajuan.value.filter(p => p.statusTerakhir === 'Ditolak').length)

  async function fetchPengajuan() {
    isLoading.value = true
    try {
      const token = localStorage.getItem('simtah_token')
      if (!token) return
      
      const res = await fetch('http://localhost:3000/api/pengajuan', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        daftarPengajuan.value = await res.json()
      }
    } catch (e) {
      console.error('Error fetching pengajuan:', e)
    } finally {
      isLoading.value = false
    }
  }

  function getPengajuanById(id) {
    return daftarPengajuan.value.find(p => p.id === parseInt(id))
  }

  function getPengajuanByNoReg(noReg) {
    return daftarPengajuan.value.find(p => p.noRegistrasi === noReg)
  }

  function getPengajuanByPemohon(userId) {
    // API already filters for masyarakat, so we can just return the array
    return daftarPengajuan.value
  }

  async function tambahPengajuan(data) {
    isLoading.value = true
    try {
      const token = localStorage.getItem('simtah_token')
      const res = await fetch('http://localhost:3000/api/pengajuan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })
      const result = await res.json()
      if (res.ok) {
        await fetchPengajuan()
        return result.noRegistrasi
      }
      throw new Error(result.message || 'Gagal membuat pengajuan')
    } catch (e) {
      console.error(e)
      throw e
    } finally {
      isLoading.value = false
    }
  }

  async function updateStatus(id, status, keterangan = '') {
    try {
      const token = localStorage.getItem('simtah_token')
      const res = await fetch(`http://localhost:3000/api/pengajuan/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ statusTerakhir: status })
      })
      if (res.ok) {
        await fetchPengajuan()
      }
    } catch (e) {
      console.error('Error updating status:', e)
    }
  }

  return {
    daftarPengajuan,
    isLoading,
    totalPengajuan,
    totalSelesai,
    totalDiproses,
    totalDitolak,
    getPengajuanById,
    getPengajuanByNoReg,
    getPengajuanByPemohon,
    tambahPengajuan,
    updateStatus,
    fetchPengajuan
  }
})
