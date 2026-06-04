<template>
  <div class="app-layout">
    <!-- Sidebar -->
    <AppSidebar :collapsed="sidebarCollapsed" @toggle="toggleSidebar" @logout="handleLogout" />

    <!-- Mobile Overlay -->
    <Transition name="fade">
      <div v-if="!sidebarCollapsed && isMobile" class="sidebar-overlay" @click="sidebarCollapsed = true"></div>
    </Transition>

    <!-- Main area -->
    <div class="main-area" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <AppHeader :collapsed="sidebarCollapsed" @toggle-sidebar="toggleSidebar" @logout="handleLogout" />
      <main class="main-content">
        <RouterView v-slot="{ Component }">
          <Transition name="slide-up" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>

    <!-- Logout Overlay -->
    <div v-if="showLogoutOverlay" class="logout-overlay">
      <div class="logout-content">
        <div class="logout-icon-wrapper">
          <img src="/logo-bpn.png" alt="BPN" class="logout-logo" />
        </div>
        <div class="logout-text">
          <h2>Sampai Jumpa</h2>
          <p>Terima kasih telah menggunakan SIMTAH</p>
        </div>
        <div class="logout-loader">
          <div class="loader-bar"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { usePengajuanStore } from '../../stores/pengajuan'
import { useNotifikasiStore } from '../../stores/notifikasi'
import { useChatStore } from '../../stores/chat'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const auth = useAuthStore()
const pengajuan = usePengajuanStore()
const notifikasi = useNotifikasiStore()
const chatStore = useChatStore()
const router = useRouter()

const isMobile = ref(window.innerWidth <= 768)
const sidebarCollapsed = ref(isMobile.value)
const route = useRoute()

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function handleResize() {
  const mobile = window.innerWidth <= 768
  if (mobile !== isMobile.value) {
    isMobile.value = mobile
    sidebarCollapsed.value = mobile
  }
}

const showLogoutOverlay = ref(false)

async function handleLogout() {
  showLogoutOverlay.value = true
  chatStore.reset()
  setTimeout(() => {
    auth.logout()
    router.push('/login')
  }, 2000)
}

watch(() => route.path, () => {
  if (isMobile.value) sidebarCollapsed.value = true
})

onMounted(() => {
  window.addEventListener('resize', handleResize)
  if (auth.isLoggedIn) {
    pengajuan.fetchPengajuan()
    notifikasi.fetchNotifikasi()
    chatStore.fetchRooms()
  }
})
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-base);
  overflow-x: hidden;
}

.main-area {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left var(--transition-normal);
  min-width: 0;
}

.main-area.sidebar-collapsed {
  margin-left: var(--sidebar-collapsed);
}

.main-content {
  flex: 1;
  padding: 24px;
  margin-top: var(--header-height);
  overflow: auto;
  min-width: 0;
}

@media (max-width: 768px) {
  .main-area {
    margin-left: 0 !important;
  }
  .main-area.sidebar-collapsed {
    margin-left: 0 !important;
  }
  .main-content {
    padding: 16px;
  }
  .sidebar-overlay {
    position: fixed;
    inset: 0;
    background: rgba(11, 20, 38, 0.6);
    backdrop-filter: blur(3px);
    z-index: 240;
  }
}

.logout-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(255,255,255,0.9);
  z-index: 9999;
  display: flex; align-items: center; justify-content: center;
  backdrop-filter: blur(10px);
}
.logout-content { text-align: center; }
.logout-icon-wrapper { width: 80px; height: 80px; background: white; border-radius: 20px; padding: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); margin: 0 auto 24px; animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
.logout-logo { width: 100%; height: 100%; object-fit: contain; }
.logout-text h2 { font-size: 1.8rem; font-weight: 800; color: var(--text-primary); margin-bottom: 8px; animation: fadeUp 0.5s ease 0.1s both; }
.logout-text p { color: var(--text-muted); font-size: 0.95rem; animation: fadeUp 0.5s ease 0.2s both; }
.logout-loader { width: 200px; height: 4px; background: var(--bg-input); border-radius: 4px; margin: 32px auto 0; overflow: hidden; animation: fadeUp 0.5s ease 0.3s both; }
.loader-bar { width: 40%; height: 100%; background: var(--color-primary); border-radius: 4px; animation: loadBar 1s ease-in-out infinite; }

@keyframes scaleIn { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes fadeUp { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes loadBar { 0% { transform: translateX(-100%); } 100% { transform: translateX(250%); } }
</style>
