<template>
  <header class="app-header" :class="{ 'collapsed': collapsed }">
    <!-- Left: Toggle + Breadcrumb -->
    <div class="header-left">
      <button class="toggle-btn" @click="$emit('toggle-sidebar')">
        <Menu :size="20" />
      </button>
      <nav class="breadcrumb" aria-label="breadcrumb">
        <RouterLink to="/" class="breadcrumb-item home-link">
          <Home :size="14" />
          <span>Beranda</span>
        </RouterLink>
        <template v-for="(crumb, i) in breadcrumbs" :key="i">
          <ChevronRight :size="14" class="breadcrumb-sep" />
          <span class="breadcrumb-item" :class="{ active: i === breadcrumbs.length - 1 }">
            {{ crumb.label }}
          </span>
        </template>
      </nav>
    </div>

    <!-- Right: Notifications + User -->
    <div class="header-right">
      <!-- Dark Mode Toggle -->
      <button class="icon-btn" @click="themeStore.toggleTheme" :data-tooltip="themeStore.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'">
        <Sun v-if="themeStore.theme === 'dark'" :size="20" />
        <Moon v-else :size="20" />
      </button>

      <!-- Notifikasi -->
      <div class="notif-wrapper" ref="notifRef">
        <button class="icon-btn" @click="toggleNotif" :class="{ active: showNotif }">
          <Bell :size="20" />
          <span v-if="notif.unreadCount > 0" class="notif-badge">{{ notif.unreadCount }}</span>
        </button>

        <!-- Notif Dropdown -->
        <Transition name="slide-down">
          <div v-if="showNotif" class="notif-dropdown">
            <div class="notif-header">
              <span class="font-semibold">Notifikasi</span>
              <button class="text-xs text-primary" @click="notif.markAllRead()">Tandai semua dibaca</button>
            </div>
            <div class="notif-list">
              <div
                v-for="item in notif.notifikasi.slice(0, 6)"
                :key="item.id"
                class="notif-item"
                :class="{ unread: !item.dibaca }"
                @click="() => { notif.markAsRead(item.id); showNotif = false; router.push(item.link) }"
              >
                <div class="notif-dot" :class="`dot-${item.tipe}`"></div>
                <div class="notif-content">
                  <p class="notif-title">{{ item.judul }}</p>
                  <p class="notif-pesan">{{ item.pesan }}</p>
                  <p class="notif-waktu">{{ notif.formatWaktu(item.waktu) }}</p>
                </div>
              </div>
            </div>
            <div class="notif-footer">
              <RouterLink to="/riwayat" @click="showNotif = false">Lihat semua notifikasi</RouterLink>
            </div>
          </div>
        </Transition>
      </div>

      <!-- Divider -->
      <div class="header-divider"></div>

      <!-- User Dropdown -->
      <div class="user-wrapper" ref="userRef">
        <button class="user-btn" @click="toggleUser">
          <div class="header-avatar">{{ userInitials }}</div>
          <div class="user-text" v-if="!isMobile">
            <span class="user-name">{{ auth.currentUser?.nama?.split(' ')[0] }}</span>
            <span class="user-role-label">{{ auth.currentUser?.role }}</span>
          </div>
          <ChevronDown :size="16" class="chevron" :class="{ rotated: showUser }" />
        </button>

        <Transition name="slide-down">
          <div v-if="showUser" class="user-dropdown">
            <div class="user-info-card">
              <div class="header-avatar lg">{{ userInitials }}</div>
              <div>
                <p class="font-semibold text-sm">{{ auth.currentUser?.nama }}</p>
                <p class="text-xs text-muted mt-1">{{ auth.currentUser?.email }}</p>
                <span class="badge badge-primary mt-1">{{ auth.currentUser?.role }}</span>
              </div>
            </div>
            <hr class="section-divider" style="margin: 8px 0" />
            <button class="dropdown-item danger" @click="$emit('logout'); showUser = false">
              <LogOut :size="16" />
              <span>Keluar dari SIMTAH</span>
            </button>
          </div>
        </Transition>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Menu, Bell, Home, ChevronRight, ChevronDown, LogOut, Sun, Moon } from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
import { useNotifikasiStore } from '../../stores/notifikasi'
import { useThemeStore } from '../../stores/theme'

defineProps({
  collapsed: Boolean
})

defineEmits(['toggle-sidebar', 'logout'])

const auth = useAuthStore()
const notif = useNotifikasiStore()
const themeStore = useThemeStore()
const route = useRoute()
const router = useRouter()

const showNotif = ref(false)
const showUser = ref(false)
const notifRef = ref(null)
const userRef = ref(null)
const isMobile = ref(window.innerWidth < 640)

const userInitials = computed(() => {
  const name = auth.currentUser?.nama || ''
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
})

const routeLabels = {
  'pengajuan': 'Pengajuan',
  'baru': 'Ajukan Sertifikat',
  'tracking': 'Cek Status',
  'daftar': 'Daftar Pengajuan',
  'data-tanah': 'Data Tanah',
  'gis': 'Peta Interaktif',
  'users': 'Manajemen User',
  'dokumen': 'Upload Dokumen',
  'riwayat': 'Riwayat',
  'laporan': 'Laporan',
}

const breadcrumbs = computed(() => {
  if (route.path === '/') return []
  return route.path.split('/').filter(Boolean).map(seg => ({
    label: routeLabels[seg] || seg,
  }))
})

function toggleNotif() { showNotif.value = !showNotif.value; showUser.value = false }
function toggleUser() { showUser.value = !showUser.value; showNotif.value = false }

function handleClickOutside(e) {
  if (notifRef.value && !notifRef.value.contains(e.target)) showNotif.value = false
  if (userRef.value && !userRef.value.contains(e.target)) showUser.value = false
}



onMounted(() => document.addEventListener('click', handleClickOutside))
onUnmounted(() => document.removeEventListener('click', handleClickOutside))
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  right: 0;
  left: var(--sidebar-width);
  height: var(--header-height);
  background: var(--bg-header);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  z-index: var(--z-header);
  transition: left var(--transition-normal);
}

.app-header.collapsed {
  left: var(--sidebar-collapsed);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  background: var(--bg-input);
  transition: all var(--transition-fast);
}

.toggle-btn:hover { color: var(--text-primary); background: var(--bg-input-focus); }

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
}

.breadcrumb-item {
  color: var(--text-muted);
  display: flex;
  align-items: center;
  gap: 4px;
}

.breadcrumb-item.active { color: var(--text-secondary); }
.home-link:hover { color: var(--color-primary-light); }
.breadcrumb-sep { color: var(--text-muted); opacity: 0.5; }

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  background: var(--bg-input);
  transition: all var(--transition-fast);
}

.icon-btn:hover, .icon-btn.active {
  color: var(--text-primary);
  background: var(--bg-input-focus);
  border: 1px solid var(--border-color-hover);
}

.notif-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--color-primary);
  color: white;
  font-size: 0.6rem;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
}

.header-divider {
  width: 1px;
  height: 24px;
  background: var(--border-color);
}

/* Notifikasi Dropdown */
.notif-wrapper, .user-wrapper { position: relative; }

.notif-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 360px;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  z-index: 50;
  overflow: hidden;
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--border-color);
}

.notif-list { max-height: 340px; overflow-y: auto; }

.notif-item {
  display: flex;
  gap: 12px;
  padding: 14px 20px;
  cursor: pointer;
  transition: background var(--transition-fast);
  border-bottom: 1px solid rgba(255,255,255,0.04);
}

.notif-item:hover { background: rgba(255,255,255,0.04); }
.notif-item.unread { background: rgba(192, 57, 43, 0.05); }

.notif-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 5px;
}
.dot-success { background: var(--color-success); }
.dot-warning { background: var(--color-accent); }
.dot-error { background: var(--color-error); }
.dot-info { background: var(--color-info); }

.notif-content { flex: 1; min-width: 0; }
.notif-title { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); margin-bottom: 2px; }
.notif-pesan { font-size: 0.75rem; color: var(--text-muted); line-height: 1.4; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.notif-waktu { font-size: 0.7rem; color: var(--text-muted); margin-top: 4px; }

.notif-footer {
  padding: 12px 20px;
  border-top: 1px solid var(--border-color);
  text-align: center;
  font-size: 0.8rem;
  color: var(--color-primary-light);
}

/* User Button & Dropdown */
.user-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border-radius: var(--radius-md);
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  transition: all var(--transition-fast);
}

.user-btn:hover { background: var(--bg-input-focus); border-color: var(--border-color-hover); }

.header-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.header-avatar.lg {
  width: 48px;
  height: 48px;
  font-size: 1rem;
}

.user-text { display: flex; flex-direction: column; text-align: left; }
.user-name { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); }
.user-role-label { font-size: 0.65rem; color: var(--text-muted); }

.chevron { color: var(--text-muted); transition: transform var(--transition-fast); }
.chevron.rotated { transform: rotate(180deg); }

.user-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 260px;
  background: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xl);
  z-index: 50;
  padding: 16px;
  overflow: hidden;
}

.user-info-card { display: flex; align-items: center; gap: 12px; }

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  font-size: 0.85rem;
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}
.dropdown-item:hover { background: rgba(255,255,255,0.06); color: var(--text-primary); }
.dropdown-item.danger:hover { background: var(--color-error-light); color: var(--color-error); }

@media (max-width: 768px) {
  .app-header {
    left: 0 !important;
    padding: 0 16px;
  }
  .breadcrumb {
    display: none;
  }
  .notif-dropdown {
    width: 280px;
    right: -40px;
  }
}

/* Logout Overlay */
.logout-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(17, 30, 53, 0.95);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
</style>
