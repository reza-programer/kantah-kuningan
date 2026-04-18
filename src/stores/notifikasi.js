import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { notifikasiData } from '../data/notifikasi'

export const useNotifikasiStore = defineStore('notifikasi', () => {
  const notifikasi = ref([...notifikasiData])

  const unreadCount = computed(() => notifikasi.value.filter(n => !n.dibaca).length)
  const unreadList = computed(() => notifikasi.value.filter(n => !n.dibaca))

  function markAsRead(id) {
    const n = notifikasi.value.find(n => n.id === id)
    if (n) n.dibaca = true
  }

  function markAllRead() {
    notifikasi.value.forEach(n => n.dibaca = true)
  }

  function addNotifikasi(data) {
    notifikasi.value.unshift({
      id: Date.now(),
      dibaca: false,
      waktu: new Date().toISOString(),
      ...data,
    })
  }

  function formatWaktu(waktu) {
    const now = new Date()
    const date = new Date(waktu)
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return 'Baru saja'
    if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
    return `${Math.floor(diff / 86400)} hari lalu`
  }

  return { notifikasi, unreadCount, unreadList, markAsRead, markAllRead, addNotifikasi, formatWaktu }
})
