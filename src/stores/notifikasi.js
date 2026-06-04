import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useNotifikasiStore = defineStore('notifikasi', () => {
  const notifikasi = ref([])

  const unreadCount = computed(() => notifikasi.value.filter(n => !n.dibaca).length)
  const unreadList = computed(() => notifikasi.value.filter(n => !n.dibaca))

  async function fetchNotifikasi() {
    try {
      const token = localStorage.getItem('simtah_token')
      if (!token) return
      
      const res = await fetch('http://localhost:3000/api/notifikasi', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        notifikasi.value = await res.json()
      }
    } catch (e) {
      console.error('Error fetching notifikasi:', e)
    }
  }

  async function markAsRead(id) {
    try {
      const token = localStorage.getItem('simtah_token')
      const res = await fetch(`http://localhost:3000/api/notifikasi/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        await fetchNotifikasi()
      }
    } catch (e) {
      console.error('Error marking as read:', e)
    }
  }

  async function markAllRead() {
    try {
      const token = localStorage.getItem('simtah_token')
      const res = await fetch(`http://localhost:3000/api/notifikasi/read-all`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        await fetchNotifikasi()
      }
    } catch (e) {
      console.error('Error marking all as read:', e)
    }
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

  return { notifikasi, unreadCount, unreadList, fetchNotifikasi, markAsRead, markAllRead, addNotifikasi, formatWaktu }
})
