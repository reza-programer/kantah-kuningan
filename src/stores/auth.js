import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usersData, demoAccounts } from '../data/users'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(JSON.parse(localStorage.getItem('simtah_user') || 'null'))
  const isLoading = ref(false)
  const loginError = ref('')

  const isLoggedIn = computed(() => !!currentUser.value)
  const isAdmin = computed(() => currentUser.value?.role === 'Admin')
  const isPetugas = computed(() => currentUser.value?.role === 'Petugas')
  const isMasyarakat = computed(() => currentUser.value?.role === 'Masyarakat')

  function login(username, password) {
    isLoading.value = true
    loginError.value = ''
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = usersData.find(
          u => u.username === username && u.password === password && u.status === 'Aktif'
        )
        if (user) {
          const { password: _, ...safeUser } = user
          currentUser.value = safeUser
          localStorage.setItem('simtah_user', JSON.stringify(safeUser))
          isLoading.value = false
          resolve(safeUser)
        } else {
          loginError.value = 'Username atau password salah!'
          isLoading.value = false
          reject(new Error('Login gagal'))
        }
      }, 800)
    })
  }

  function logout() {
    currentUser.value = null
    localStorage.removeItem('simtah_user')
  }

  function register(data) {
    isLoading.value = true
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const existing = usersData.find(u => u.username === data.username)
        if (existing) {
          isLoading.value = false
          reject(new Error('Username sudah terdaftar!'))
          return
        }

        const newUser = {
          id: usersData.length + 1,
          ...data,
          role: 'Masyarakat',
          status: 'Aktif',
          avatar: null,
          wilayah: '-',
          tanggalDaftar: new Date().toISOString().split('T')[0],
          lastLogin: null,
        }
        usersData.push(newUser)
        isLoading.value = false
        resolve(true)
      }, 1000)
    })
  }

  return {
    currentUser,
    isLoading,
    loginError,
    isLoggedIn,
    isAdmin,
    isPetugas,
    isMasyarakat,
    login,
    logout,
    register,
  }
})
