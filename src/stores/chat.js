import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const BASE = 'http://localhost:3000/api/chat'

function getToken() {
  return localStorage.getItem('simtah_token')
}

export const useChatStore = defineStore('chat', () => {
  const rooms = ref([])
  const activeRoomId = ref(null)
  const messages = ref([]) // messages of active room
  const isLoading = ref(false)
  const isSending = ref(false)
  const pollingTimer = ref(null)

  const totalUnread = computed(() => rooms.value.reduce((sum, r) => sum + (r.unread_count || 0), 0))
  const activeRoom = computed(() => rooms.value.find(r => r.id === activeRoomId.value))

  async function fetchRooms() {
    try {
      const res = await fetch(`${BASE}/rooms`, { headers: { Authorization: `Bearer ${getToken()}` } })
      if (res.ok) rooms.value = await res.json()
    } catch (e) { console.error(e) }
  }

  async function openOrCreateRoom(isMasyarakat = false) {
    if (isMasyarakat) {
      const res = await fetch(`${BASE}/rooms`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      const data = await res.json()
      activeRoomId.value = data.id
      await fetchRooms()
      await fetchMessages(data.id)
      return data.id
    }
  }

  async function fetchMessages(roomId) {
    isLoading.value = true
    try {
      const res = await fetch(`${BASE}/rooms/${roomId}/messages`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })
      if (res.ok) messages.value = await res.json()
      await markRead(roomId)
      // update unread count in rooms list
      const room = rooms.value.find(r => r.id === roomId)
      if (room) room.unread_count = 0
    } catch (e) { console.error(e) }
    isLoading.value = false
  }

  async function selectRoom(roomId) {
    activeRoomId.value = roomId
    await fetchMessages(roomId)
  }

  async function sendMessage(roomId, pesan) {
    isSending.value = true
    try {
      const res = await fetch(`${BASE}/rooms/${roomId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ pesan })
      })
      if (res.ok) {
        const msg = await res.json()
        messages.value.push(msg)
        const room = rooms.value.find(r => r.id === roomId)
        if (room) { room.last_message = pesan; room.last_time = msg.created_at }
      }
    } catch (e) { console.error(e) }
    isSending.value = false
  }

  async function markRead(roomId) {
    try {
      await fetch(`${BASE}/rooms/${roomId}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${getToken()}` }
      })
    } catch (e) {}
  }

  function startPolling(roomId, intervalMs = 4000) {
    stopPolling()
    pollingTimer.value = setInterval(async () => {
      if (roomId) {
        const res = await fetch(`${BASE}/rooms/${roomId}/messages`, {
          headers: { Authorization: `Bearer ${getToken()}` }
        })
        if (res.ok) {
          const newMsgs = await res.json()
          if (newMsgs.length !== messages.value.length) {
            messages.value = newMsgs
            await markRead(roomId)
          }
        }
      }
      await fetchRooms()
    }, intervalMs)
  }

  function stopPolling() {
    if (pollingTimer.value) {
      clearInterval(pollingTimer.value)
      pollingTimer.value = null
    }
  }

  function reset() {
    stopPolling()
    rooms.value = []
    activeRoomId.value = null
    messages.value = []
  }

  return {
    rooms, activeRoomId, messages, isLoading, isSending, totalUnread, activeRoom,
    fetchRooms, openOrCreateRoom, fetchMessages, selectRoom, sendMessage, markRead,
    startPolling, stopPolling, reset
  }
})
