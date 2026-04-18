<template>
  <aside class="sidebar" :class="{ collapsed }">
    <!-- Logo -->
    <div class="sidebar-logo">
      <div class="logo-mark">
        <img src="/logo-bpn.png" alt="BPN" class="logo-img" />
      </div>
      <Transition name="fade">
        <div v-if="!collapsed" class="logo-text">
          <span class="logo-title">SIMTAH</span>
          <span class="logo-sub">BPN Kab. Kuningan</span>
        </div>
      </Transition>
    </div>

    <!-- User Info -->
    <div class="sidebar-user" v-if="!collapsed">
      <div class="user-avatar">{{ userInitials }}</div>
      <div class="user-info">
        <p class="user-name">{{ auth.currentUser?.nama }}</p>
        <span class="user-role" :class="roleClass">{{ auth.currentUser?.role }}</span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="sidebar-nav">
      <div v-for="group in filteredMenu" :key="group.group">
        <p v-if="!collapsed" class="nav-group-label">{{ group.group }}</p>
        <RouterLink
          v-for="item in group.items"
          :key="item.name"
          :to="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
          :data-tooltip="collapsed ? item.label : undefined"
        >
          <component :is="item.icon" :size="20" class="nav-icon" />
          <Transition name="fade">
            <span v-if="!collapsed" class="nav-label">{{ item.label }}</span>
          </Transition>
          <span v-if="!collapsed && item.badge" class="nav-badge">{{ item.badge }}</span>
        </RouterLink>
      </div>
    </nav>

    <!-- Toggle Button -->
    <button class="sidebar-toggle" @click="$emit('toggle')">
      <ChevronLeft v-if="!collapsed" :size="18" />
      <ChevronRight v-else :size="18" />
    </button>

    <!-- Logout -->
    <div class="sidebar-footer">
      <button class="nav-item logout-btn" @click="handleLogout">
        <LogOut :size="20" class="nav-icon" />
        <Transition name="fade">
          <span v-if="!collapsed" class="nav-label">Keluar</span>
        </Transition>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard, FileText, Search, Database, Map, Users,
  Bell, Upload, Archive, BarChart3, ChevronLeft, ChevronRight, LogOut
} from 'lucide-vue-next'
import { useAuthStore } from '../../stores/auth'
import { useNotifikasiStore } from '../../stores/notifikasi'

defineProps({ collapsed: Boolean })
defineEmits(['toggle'])

const auth = useAuthStore()
const notif = useNotifikasiStore()
const route = useRoute()
const router = useRouter()

const userInitials = computed(() => {
  const name = auth.currentUser?.nama || ''
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
})

const roleClass = computed(() => ({
  'role-admin': auth.currentUser?.role === 'Admin',
  'role-petugas': auth.currentUser?.role === 'Petugas',
  'role-masyarakat': auth.currentUser?.role === 'Masyarakat',
}))

const allMenu = [
  {
    group: 'Utama',
    roles: ['Admin', 'Petugas', 'Masyarakat'],
    items: [
      { name: 'Dashboard', label: 'Dashboard', path: '/', icon: LayoutDashboard },
    ],
  },
  {
    group: 'Layanan',
    roles: ['Admin', 'Petugas', 'Masyarakat'],
    items: [
      { name: 'PengajuanBaru', label: 'Ajukan Sertifikat', path: '/pengajuan/baru', icon: FileText },
      { name: 'Tracking', label: 'Cek Status Pengajuan', path: '/pengajuan/tracking', icon: Search },
    ],
  },
  {
    group: 'Manajemen',
    roles: ['Admin', 'Petugas'],
    items: [
      { name: 'DaftarPengajuan', label: 'Daftar Pengajuan', path: '/pengajuan/daftar', icon: FileText },
      { name: 'DataTanah', label: 'Data Tanah', path: '/data-tanah', icon: Database },
      { name: 'GIS', label: 'Peta Interaktif', path: '/gis', icon: Map },
      { name: 'Dokumen', label: 'Upload Dokumen', path: '/dokumen', icon: Upload },
    ],
  },
  {
    group: 'Administrasi',
    roles: ['Admin'],
    items: [
      { name: 'Users', label: 'Manajemen User', path: '/users', icon: Users },
      { name: 'Laporan', label: 'Laporan & Monitoring', path: '/laporan', icon: BarChart3 },
    ],
  },
  {
    group: 'Riwayat',
    roles: ['Admin', 'Petugas', 'Masyarakat'],
    items: [
      { name: 'Riwayat', label: 'Riwayat Pengajuan', path: '/riwayat', icon: Archive },
    ],
  },
]

const filteredMenu = computed(() => {
  const role = auth.currentUser?.role
  return allMenu
    .filter(g => g.roles.includes(role))
    .map(g => ({
      ...g,
      items: g.items.map(item => ({
        ...item,
        badge: item.name === 'Notifikasi' ? notif.unreadCount || null : null,
      })),
    }))
})

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

async function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  z-index: var(--z-sidebar);
  transition: width var(--transition-normal), transform var(--transition-normal);
  overflow: hidden;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed);
}

@media (max-width: 768px) {
  .sidebar {
    width: var(--sidebar-width) !important;
    transform: translateX(0);
    z-index: 250;
  }
  .sidebar.collapsed {
    transform: translateX(-100%);
  }
}

/* Logo */
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 16px;
  border-bottom: 1px solid var(--border-color);
  min-height: 72px;
}

.logo-mark {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: white;
  padding: 2px;
}

.logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.logo-text {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.logo-title {
  font-family: 'Poppins', sans-serif;
  font-weight: 800;
  font-size: 1rem;
  color: var(--text-primary);
  letter-spacing: 1px;
  white-space: nowrap;
}

.logo-sub {
  font-size: 0.65rem;
  color: var(--color-accent);
  font-weight: 600;
  white-space: nowrap;
  letter-spacing: 0.3px;
}

/* User Info */
.sidebar-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid var(--border-color);
}

.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.user-info { overflow: hidden; }

.user-name {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  display: inline-block;
  margin-top: 2px;
}

.role-admin { background: var(--color-primary-glass); color: var(--color-primary-light); }
.role-petugas { background: var(--color-info-light); color: var(--color-info); }
.role-masyarakat { background: var(--color-success-light); color: var(--color-success); }

/* Navigation */
.sidebar-nav {
  flex: 1;
  padding: 12px 10px;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-group-label {
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 10px 8px 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  transition: all var(--transition-fast);
  margin-bottom: 2px;
  position: relative;
  white-space: nowrap;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(192, 57, 43, 0.25), rgba(192, 57, 43, 0.1));
  color: #E74C3C;
  border: 1px solid rgba(192, 57, 43, 0.3);
}

.nav-item.active .nav-icon { color: #E74C3C; }

.nav-icon { flex-shrink: 0; }
.nav-label { font-size: 0.875rem; font-weight: 500; }

.nav-badge {
  margin-left: auto;
  background: var(--color-primary);
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: var(--radius-full);
  min-width: 20px;
  text-align: center;
}

/* Toggle */
.sidebar-toggle {
  margin: 8px 10px;
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  color: var(--text-muted);
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--border-color);
  transition: all var(--transition-fast);
  width: calc(100% - 20px);
}

.sidebar-toggle:hover {
  color: var(--text-primary);
  border-color: var(--border-color-hover);
}

/* Footer */
.sidebar-footer {
  padding: 10px;
  border-top: 1px solid var(--border-color);
}

.logout-btn {
  width: 100%;
  color: var(--text-muted);
}

.logout-btn:hover {
  background: var(--color-error-light);
  color: var(--color-error);
}
</style>
