import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { pengajuanData } from '../data/pengajuan'

export const usePengajuanStore = defineStore('pengajuan', () => {
  const daftarPengajuan = ref([...pengajuanData])
  const isLoading = ref(false)

  const totalPengajuan = computed(() => daftarPengajuan.value.length + 1420)
  const totalSelesai = computed(() => daftarPengajuan.value.filter(p => p.statusTerakhir === 'Selesai').length + 1150)
  const totalDiproses = computed(() => daftarPengajuan.value.filter(p => !['Selesai', 'Ditolak'].includes(p.statusTerakhir)).length + 245)
  const totalDitolak = computed(() => daftarPengajuan.value.filter(p => p.statusTerakhir === 'Ditolak').length + 25)

  function getPengajuanById(id) {
    return daftarPengajuan.value.find(p => p.id === parseInt(id))
  }

  function getPengajuanByNoReg(noReg) {
    return daftarPengajuan.value.find(p => p.noRegistrasi === noReg)
  }

  function getPengajuanByPemohon(userId) {
    // For demo: return all for admin/petugas, filter for masyarakat
    return daftarPengajuan.value
  }

  function tambahPengajuan(data) {
    const noReg = `BPN-KNG-${new Date().getFullYear()}-${String(daftarPengajuan.value.length + 1).padStart(3, '0')}`
    const newPengajuan = {
      id: daftarPengajuan.value.length + 1,
      noRegistrasi: noReg,
      ...data,
      tanggalPengajuan: new Date().toISOString().split('T')[0],
      statusTerakhir: 'Diproses',
      progres: 20,
      timeline: [
        { tahap: 'Berkas Diterima', status: 'done', tanggal: new Date().toISOString().split('T')[0], keterangan: 'Berkas pengajuan telah diterima' },
        { tahap: 'Verifikasi Berkas', status: 'pending', tanggal: null, keterangan: '' },
        { tahap: 'Survey Lapangan', status: 'pending', tanggal: null, keterangan: '' },
        { tahap: 'Penerbitan Sertifikat', status: 'pending', tanggal: null, keterangan: '' },
        { tahap: 'Selesai', status: 'pending', tanggal: null, keterangan: '' },
      ],
      petugas: null,
      catatan: 'Pengajuan baru, menunggu antrian',
    }
    daftarPengajuan.value.unshift(newPengajuan)
    return noReg
  }

  function updateStatus(id, status, keterangan = '') {
    const idx = daftarPengajuan.value.findIndex(p => p.id === id)
    if (idx !== -1) {
      daftarPengajuan.value[idx].statusTerakhir = status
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
  }
})
