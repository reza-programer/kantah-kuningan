<template>
  <div class="chat-page">
    <!-- Sidebar daftar percakapan -->
    <div class="chat-sidebar" :class="{ 'sidebar-hidden': activeMobile === 'chat' }">
      <div class="chat-sidebar-header">
        <div>
          <h2>Pesan</h2>
          <p>{{ auth.isAdmin || auth.isPetugas ? 'Semua percakapan masuk' : 'Chat dengan Admin BPN' }}</p>
        </div>
        <button v-if="auth.isAdmin || auth.isPetugas" class="refresh-btn" @click="chat.fetchRooms()" title="Refresh">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6"/><path d="M2.5 22v-6h6"/><path d="M22 11.5A10 10 0 0 0 3.2 7.2M2 12.5a10 10 0 0 0 18.8 4.2"/></svg>
        </button>
      </div>

      <!-- Masyarakat: hanya satu tombol mulai chat -->
      <div v-if="auth.isMasyarakat" class="masyarakat-chat-entry">
        <button class="start-chat-btn" @click="startMasyarakatChat">
          <div class="admin-avatar-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          </div>
          <div class="admin-info">
            <span class="admin-name">Admin BPN Kuningan</span>
            <span class="admin-status">
              <span class="dot-online"></span> Siap membantu Anda
            </span>
          </div>
          <svg v-if="chat.activeRoomId" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <div class="chat-hint">
          Tanyakan seputar status pengajuan, syarat-syarat, atau keperluan pertanahan lainnya.
        </div>
      </div>

      <!-- Admin/Petugas: daftar room -->
      <div v-else class="rooms-list">
        <div v-if="chat.rooms.length === 0" class="empty-rooms">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <p>Belum ada percakapan</p>
        </div>
        <div
          v-for="room in chat.rooms"
          :key="room.id"
          class="room-item"
          :class="{ active: chat.activeRoomId === room.id }"
          @click="selectRoom(room.id)"
        >
          <div class="room-avatar">{{ room.masyarakat_nama?.[0]?.toUpperCase() }}</div>
          <div class="room-info">
            <div class="room-name-row">
              <span class="room-name">{{ room.masyarakat_nama }}</span>
              <span class="room-time">{{ formatTime(room.last_time) }}</span>
            </div>
            <div class="room-preview-row">
              <span class="room-preview">{{ room.last_message || 'Belum ada pesan' }}</span>
              <span v-if="room.unread_count > 0" class="unread-badge">{{ room.unread_count }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Area chat utama -->
    <div class="chat-main" :class="{ 'main-active': activeMobile === 'chat' }">
      <!-- Belum pilih room -->
      <div v-if="!chat.activeRoomId" class="chat-empty">
        <div class="chat-empty-inner">
          <div class="chat-empty-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </div>
          <h3>Pilih percakapan</h3>
          <p>Pilih salah satu percakapan di sebelah kiri untuk memulai</p>
        </div>
      </div>

      <!-- Chat aktif -->
      <template v-else>
        <!-- Header chat -->
        <div class="chat-header">
          <button class="back-btn" @click="activeMobile = 'list'">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div class="chat-header-avatar">
            {{ auth.isMasyarakat ? 'A' : chat.activeRoom?.masyarakat_nama?.[0]?.toUpperCase() }}
          </div>
          <div class="chat-header-info">
            <div class="chat-header-name">
              {{ auth.isMasyarakat ? 'Admin BPN Kuningan' : chat.activeRoom?.masyarakat_nama }}
            </div>
            <div class="chat-header-status">
              <span class="dot-online"></span> Online
            </div>
          </div>
        </div>

        <!-- Messages -->
        <div class="messages-area" ref="messagesArea">
          <div v-if="chat.isLoading" class="loading-msgs">
            <div class="typing-indicator"><span></span><span></span><span></span></div>
          </div>
          <template v-else>
            <div v-if="chat.messages.length === 0" class="no-msgs">
              <p>Mulai percakapan dengan mengirim pesan</p>
            </div>
            <div
              v-for="msg in chat.messages"
              :key="msg.id"
              class="msg-bubble-wrap"
              :class="{ 'is-mine': msg.sender_id === auth.currentUser?.id }"
            >
              <div class="msg-sender-label" v-if="msg.sender_id !== auth.currentUser?.id">
                {{ msg.sender_nama }}
              </div>
              <div class="msg-bubble" :class="{ 'bubble-mine': msg.sender_id === auth.currentUser?.id, 'bubble-theirs': msg.sender_id !== auth.currentUser?.id }">
                {{ msg.pesan }}
              </div>
              <div class="msg-time">{{ formatDateTime(msg.created_at) }}</div>
            </div>
          </template>
        </div>

        <!-- Input -->
        <div class="chat-input-area">
          <div class="chat-input-wrap">
            <textarea
              v-model="newMessage"
              class="chat-input"
              placeholder="Ketik pesan..."
              rows="1"
              @keydown.enter.exact.prevent="sendMessage"
              @input="autoResize"
              ref="inputRef"
            ></textarea>
            <button class="send-btn" @click="sendMessage" :disabled="!newMessage.trim() || chat.isSending">
              <svg v-if="!chat.isSending" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              <svg v-else class="spinning" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            </button>
          </div>
          <p class="input-hint">Enter untuk kirim · Shift+Enter untuk baris baru</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useChatStore } from '../../stores/chat'

const auth = useAuthStore()
const chat = useChatStore()

const newMessage = ref('')
const messagesArea = ref(null)
const inputRef = ref(null)
const activeMobile = ref('list') // 'list' | 'chat'

onMounted(async () => {
  await chat.fetchRooms()
  // Masyarakat langsung buka/buat room-nya
  if (auth.isMasyarakat) {
    await startMasyarakatChat()
  }
  chat.startPolling(chat.activeRoomId)
})

onUnmounted(() => {
  chat.stopPolling()
})

watch(() => chat.messages.length, () => {
  nextTick(scrollToBottom)
})

watch(() => chat.activeRoomId, (id) => {
  if (id) {
    chat.startPolling(id)
    activeMobile.value = 'chat'
    nextTick(scrollToBottom)
  }
})

async function startMasyarakatChat() {
  await chat.openOrCreateRoom(true)
  activeMobile.value = 'chat'
  nextTick(scrollToBottom)
}

async function selectRoom(roomId) {
  await chat.selectRoom(roomId)
  activeMobile.value = 'chat'
  nextTick(scrollToBottom)
}

async function sendMessage() {
  const msg = newMessage.value.trim()
  if (!msg || !chat.activeRoomId) return
  newMessage.value = ''
  if (inputRef.value) inputRef.value.style.height = 'auto'
  await chat.sendMessage(chat.activeRoomId, msg)
  nextTick(scrollToBottom)
}

function scrollToBottom() {
  if (messagesArea.value) {
    messagesArea.value.scrollTop = messagesArea.value.scrollHeight
  }
}

function autoResize(e) {
  const el = e.target
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 140) + 'px'
}

function formatTime(dt) {
  if (!dt) return ''
  const d = new Date(dt)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  }
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
}

function formatDateTime(dt) {
  if (!dt) return ''
  return new Date(dt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.chat-page {
  display: grid;
  grid-template-columns: 320px 1fr;
  height: calc(100vh - var(--header-height) - 48px);
  gap: 0;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
}

/* ===== SIDEBAR ===== */
.chat-sidebar {
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  background: var(--bg-surface);
  min-height: 0;
}

.chat-sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-shrink: 0;
}
.chat-sidebar-header h2 {
  font-family: 'Poppins', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 2px;
}
.chat-sidebar-header p {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.refresh-btn {
  width: 32px; height: 32px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: transparent;
  color: var(--text-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer;
  transition: all 0.18s;
  flex-shrink: 0;
}
.refresh-btn:hover { color: var(--text-primary); border-color: var(--border-color-hover); }

/* Masyarakat entry */
.masyarakat-chat-entry { padding: 16px; }
.start-chat-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: linear-gradient(135deg, rgba(192,57,43,0.12), rgba(26,58,92,0.12));
  border: 1px solid rgba(192,57,43,0.25);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}
.start-chat-btn:hover {
  background: linear-gradient(135deg, rgba(192,57,43,0.2), rgba(26,58,92,0.2));
  transform: translateY(-1px);
}
.admin-avatar-lg {
  width: 48px; height: 48px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex; align-items: center; justify-content: center;
}
.admin-info { flex: 1; }
.admin-name { display: block; font-weight: 600; font-size: 0.9rem; color: var(--text-primary); }
.admin-status { display: flex; align-items: center; gap: 5px; font-size: 0.75rem; color: var(--text-muted); margin-top: 3px; }
.dot-online { width: 7px; height: 7px; background: #27AE60; border-radius: 50%; display: inline-block; }
.chat-hint {
  margin-top: 12px; font-size: 0.78rem; color: var(--text-muted);
  line-height: 1.6; padding: 10px 12px;
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}

/* Room list */
.rooms-list { flex: 1; overflow-y: auto; }
.empty-rooms {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 60px 20px; gap: 12px; color: var(--text-muted);
}
.empty-rooms p { font-size: 0.85rem; }

.room-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
  border-bottom: 1px solid var(--border-color);
}
.room-item:hover { background: rgba(255,255,255,0.04); }
.room-item.active { background: rgba(192,57,43,0.1); border-right: 3px solid var(--color-primary); }

.room-avatar {
  width: 42px; height: 42px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--color-secondary), var(--color-secondary-light));
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 1rem; color: white;
}
.room-info { flex: 1; min-width: 0; }
.room-name-row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.room-name { font-weight: 600; font-size: 0.875rem; color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.room-time { font-size: 0.7rem; color: var(--text-muted); flex-shrink: 0; }
.room-preview-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 3px; }
.room-preview { font-size: 0.78rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.unread-badge {
  background: var(--color-primary); color: white;
  font-size: 0.65rem; font-weight: 700;
  padding: 2px 7px; border-radius: var(--radius-full);
  min-width: 20px; text-align: center; flex-shrink: 0;
}

/* ===== CHAT MAIN ===== */
.chat-main {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--bg-base);
}

.chat-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chat-empty-inner {
  text-align: center;
  color: var(--text-muted);
  padding: 40px;
}
.chat-empty-icon {
  width: 80px; height: 80px; border-radius: 50%;
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border-color);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px;
}
.chat-empty-inner h3 { font-family: 'Poppins', sans-serif; font-size: 1.1rem; color: var(--text-secondary); margin-bottom: 6px; }
.chat-empty-inner p { font-size: 0.83rem; }

/* Chat header */
.chat-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-card);
  flex-shrink: 0;
}
.back-btn {
  display: none;
  width: 32px; height: 32px;
  border-radius: var(--radius-sm); border: 1px solid var(--border-color);
  background: transparent; color: var(--text-muted);
  align-items: center; justify-content: center;
  cursor: pointer;
}
.chat-header-avatar {
  width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 1rem; color: white;
}
.chat-header-name { font-weight: 600; font-size: 0.9rem; color: var(--text-primary); }
.chat-header-status { display: flex; align-items: center; gap: 5px; font-size: 0.75rem; color: #27AE60; margin-top: 2px; }

/* Messages area */
.messages-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background:
    radial-gradient(circle at 10% 90%, rgba(192,57,43,0.03) 0%, transparent 50%),
    radial-gradient(circle at 90% 10%, rgba(26,58,92,0.04) 0%, transparent 50%);
}

.loading-msgs { display: flex; align-items: center; justify-content: center; padding: 40px; }
.no-msgs { text-align: center; color: var(--text-muted); font-size: 0.83rem; padding: 40px; }

.msg-bubble-wrap {
  display: flex;
  flex-direction: column;
  max-width: 72%;
  margin-bottom: 8px;
}
.msg-bubble-wrap.is-mine {
  align-self: flex-end;
  align-items: flex-end;
}

.msg-sender-label {
  font-size: 0.7rem;
  color: var(--text-muted);
  margin-bottom: 4px;
  margin-left: 4px;
}

.msg-bubble {
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 0.875rem;
  line-height: 1.55;
  word-break: break-word;
}
.bubble-theirs {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  border-bottom-left-radius: 4px;
}
.bubble-mine {
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  border-bottom-right-radius: 4px;
}
.msg-time {
  font-size: 0.68rem;
  color: var(--text-muted);
  margin-top: 4px;
  padding: 0 4px;
}

/* Input area */
.chat-input-area {
  padding: 16px 20px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-card);
  flex-shrink: 0;
}
.chat-input-wrap {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 8px 8px 8px 16px;
  transition: border-color 0.18s;
}
.chat-input-wrap:focus-within {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-glass);
}
.chat-input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-family: inherit;
  font-size: 0.9rem;
  line-height: 1.5;
  resize: none;
  max-height: 140px;
  overflow-y: auto;
  padding: 4px 0;
}
.chat-input::placeholder { color: var(--text-muted); }
.send-btn {
  width: 40px; height: 40px; border-radius: 12px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white; border: none; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.18s;
}
.send-btn:hover:not(:disabled) { transform: scale(1.05); }
.send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.input-hint { font-size: 0.7rem; color: var(--text-muted); margin-top: 6px; text-align: center; }

/* Typing indicator */
.typing-indicator {
  display: flex; gap: 5px; padding: 10px;
}
.typing-indicator span {
  width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted);
  animation: bounce 1.2s infinite;
}
.typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
.typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
@keyframes bounce { 0%,60%,100% { transform: translateY(0); } 30% { transform: translateY(-8px); } }

.spinning { animation: spin 0.9s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .chat-page { grid-template-columns: 1fr; position: relative; }
  .chat-sidebar { position: absolute; inset: 0; z-index: 2; }
  .chat-sidebar.sidebar-hidden { display: none; }
  .chat-main { position: absolute; inset: 0; z-index: 1; }
  .chat-main.main-active { z-index: 3; }
  .back-btn { display: flex; }
}
</style>
