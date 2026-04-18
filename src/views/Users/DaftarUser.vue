<template>
  <div class="users-page">
    <div class="page-header flex-between">
      <div>
        <h1 class="page-title">Manajemen User</h1>
        <p class="page-subtitle">Kelola akun pengguna sistem SIMTAH</p>
      </div>
      <button class="btn btn-primary" @click="showForm = true; editUser = null; resetForm()">
        <UserPlus :size="18" /> Tambah User
      </button>
    </div>

    <!-- Role Stats -->
    <div class="grid-3 mb-6">
      <div class="role-card admin">
        <Shield :size="28" />
        <div>
          <p class="role-count">{{ roleCount('Admin') }}</p>
          <p class="role-type">Admin</p>
        </div>
      </div>
      <div class="role-card petugas">
        <Briefcase :size="28" />
        <div>
          <p class="role-count">{{ roleCount('Petugas') }}</p>
          <p class="role-type">Petugas Lapangan</p>
        </div>
      </div>
      <div class="role-card masyarakat">
        <Users :size="28" />
        <div>
          <p class="role-count">{{ roleCount('Masyarakat') }}</p>
          <p class="role-type">Masyarakat</p>
        </div>
      </div>
    </div>

    <!-- Filter -->
    <div class="card filter-bar mb-4">
      <div class="search-wrapper" style="flex:1">
        <Search :size="16" class="search-icon" />
        <input v-model="search" type="text" class="form-control search-input" placeholder="Cari nama, username, email..." />
      </div>
      <select v-model="filterRole" class="form-control" style="width:180px">
        <option value="">Semua Role</option>
        <option>Admin</option>
        <option>Petugas</option>
        <option>Masyarakat</option>
      </select>
      <select v-model="filterStatus" class="form-control" style="width:160px">
        <option value="">Semua Status</option>
        <option>Aktif</option>
        <option>Nonaktif</option>
      </select>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Username</th>
              <th>Email</th>
              <th>No. Telp</th>
              <th>Role</th>
              <th>Wilayah</th>
              <th>Status</th>
              <th>Last Login</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in filtered" :key="u.id">
              <td>
                <div class="flex gap-2" style="align-items:center">
                  <div class="user-avatar-mini" :class="`av-${u.role.toLowerCase()}`">{{ u.nama[0] }}</div>
                  <span style="font-size:0.875rem; font-weight:600; color:var(--text-primary)">{{ u.nama }}</span>
                </div>
              </td>
              <td><code style="font-size:0.8rem; color:var(--color-accent)">{{ u.username }}</code></td>
              <td class="text-sm text-muted">{{ u.email }}</td>
              <td class="text-sm text-muted">{{ u.noTelp }}</td>
              <td><span class="badge" :class="roleBadge(u.role)">{{ u.role }}</span></td>
              <td class="text-sm text-muted" style="max-width:140px; word-break:break-word">{{ u.wilayah }}</td>
              <td>
                <span class="badge" :class="u.status === 'Aktif' ? 'badge-success' : 'badge-error'">{{ u.status }}</span>
              </td>
              <td class="text-xs text-muted">{{ formatDateTime(u.lastLogin) }}</td>
              <td>
                <div class="flex gap-2">
                  <button class="btn btn-ghost btn-sm" @click="openEdit(u)" data-tooltip="Edit">
                    <Edit :size="14" />
                  </button>
                  <button
                    class="btn btn-ghost btn-sm"
                    :class="u.status === 'Aktif' ? 'text-error' : 'text-success'"
                    @click="toggleStatus(u)"
                    :data-tooltip="u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'"
                  >
                    <component :is="u.status === 'Aktif' ? UserX : UserCheck" :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Form Modal -->
    <Transition name="fade">
      <div v-if="showForm" class="modal-overlay" @click.self="showForm = false">
        <div class="modal-box">
          <div class="modal-header">
            <h3>{{ editUser ? 'Edit User' : 'Tambah User Baru' }}</h3>
            <button @click="showForm = false" class="btn btn-ghost btn-sm">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Nama Lengkap</label>
                <input v-model="formUser.nama" type="text" class="form-control" placeholder="Nama lengkap" />
              </div>
              <div class="form-group">
                <label class="form-label">Username</label>
                <input v-model="formUser.username" type="text" class="form-control" placeholder="nama.pengguna" />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input v-model="formUser.email" type="email" class="form-control" placeholder="email@domain.com" />
              </div>
              <div class="form-group">
                <label class="form-label">No. Telepon</label>
                <input v-model="formUser.noTelp" type="tel" class="form-control" placeholder="08xx" />
              </div>
              <div class="form-group">
                <label class="form-label">Role</label>
                <select v-model="formUser.role" class="form-control">
                  <option>Admin</option>
                  <option>Petugas</option>
                  <option>Masyarakat</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Password {{ editUser ? '(kosongkan jika tidak diubah)' : '' }}</label>
                <input v-model="formUser.password" type="password" class="form-control" placeholder="••••••••" />
              </div>
              <div class="form-group" v-if="formUser.role === 'Petugas'" style="grid-column: 1/-1">
                <label class="form-label">Wilayah Kerja</label>
                <input v-model="formUser.wilayah" type="text" class="form-control" placeholder="Kec. A, Kec. B, ..." />
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button class="btn btn-primary" style="flex:1" @click="saveUser">
                <Save :size="16" /> Simpan
              </button>
              <button class="btn btn-ghost" @click="showForm = false">Batal</button>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Shield, Briefcase, Users, UserPlus, Search, Edit, UserX, UserCheck, Save } from 'lucide-vue-next'
import { useToast } from 'vue-toastification'
import { usersData } from '../../data/users'

const toast = useToast()
const users = ref([...usersData])
const search = ref('')
const filterRole = ref('')
const filterStatus = ref('')
const showForm = ref(false)
const editUser = ref(null)
const formUser = ref({ nama: '', username: '', email: '', noTelp: '', role: 'Petugas', password: '', wilayah: '' })

const filtered = computed(() => users.value.filter(u => {
  const q = search.value.toLowerCase()
  const matchQ = !q || u.nama.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
  const matchRole = !filterRole.value || u.role === filterRole.value
  const matchStatus = !filterStatus.value || u.status === filterStatus.value
  return matchQ && matchRole && matchStatus
}))

function roleCount(role) { return users.value.filter(u => u.role === role).length }
function roleBadge(role) { return { Admin: 'badge-primary', Petugas: 'badge-info', Masyarakat: 'badge-success' }[role] || 'badge-muted' }

function formatDateTime(d) {
  if (!d) return '-'
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}

function resetForm() {
  formUser.value = { nama: '', username: '', email: '', noTelp: '', role: 'Petugas', password: '', wilayah: '' }
}

function openEdit(u) {
  editUser.value = u
  formUser.value = { ...u, password: '' }
  showForm.value = true
}

function saveUser() {
  if (editUser.value) {
    const idx = users.value.findIndex(u => u.id === editUser.value.id)
    if (idx !== -1) users.value[idx] = { ...users.value[idx], ...formUser.value }
    toast.success('Data user berhasil diperbarui!')
  } else {
    users.value.push({ ...formUser.value, id: Date.now(), status: 'Aktif', tanggalDaftar: new Date().toISOString().split('T')[0], lastLogin: null, avatar: null })
    toast.success('User baru berhasil ditambahkan!')
  }
  showForm.value = false
  resetForm()
}

function toggleStatus(u) {
  const idx = users.value.findIndex(x => x.id === u.id)
  if (idx !== -1) {
    users.value[idx].status = users.value[idx].status === 'Aktif' ? 'Nonaktif' : 'Aktif'
    toast.info(`User ${users.value[idx].nama} ${users.value[idx].status === 'Aktif' ? 'diaktifkan' : 'dinonaktifkan'}`)
  }
}
</script>

<style scoped>
.mb-6 { margin-bottom: 24px; }
.mb-4 { margin-bottom: 16px; }
.mt-6 { margin-top: 24px; }
.filter-bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 16px 20px; }

.role-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  background: var(--bg-card);
}
.role-card.admin { border-color: rgba(192,57,43,0.3); color: var(--color-primary-light); }
.role-card.petugas { border-color: rgba(41,128,185,0.3); color: var(--color-info); }
.role-card.masyarakat { border-color: rgba(39,174,96,0.3); color: var(--color-success); }

.role-count { font-family: 'Poppins', sans-serif; font-size: 2rem; font-weight: 800; color: var(--text-primary); line-height: 1; }
.role-type { font-size: 0.8rem; color: var(--text-muted); }

.user-avatar-mini { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; color: white; flex-shrink: 0; }
.av-admin { background: linear-gradient(135deg, #C0392B, #922B21); }
.av-petugas { background: linear-gradient(135deg, #2980B9, #1A5276); }
.av-masyarakat { background: linear-gradient(135deg, #27AE60, #1E8449); }

.form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
@media (max-width: 540px) { .form-grid-2 { grid-template-columns: 1fr; } }
</style>
