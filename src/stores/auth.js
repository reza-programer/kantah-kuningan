import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const API_URL = 'http://localhost:3000/api/auth'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(JSON.parse(localStorage.getItem('simtah_user') || 'null'))
  const token = ref(localStorage.getItem('simtah_token') || null)
  const isLoading = ref(false)
  const loginError = ref('')

  const isLoggedIn = computed(() => !!currentUser.value && !!token.value)
  const isAdmin = computed(() => currentUser.value?.role === 'Admin')
  const isPetugas = computed(() => currentUser.value?.role === 'Petugas')
  const isMasyarakat = computed(() => currentUser.value?.role === 'Masyarakat')

  async function login(username, password) {
    isLoading.value = true
    loginError.value = ''
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const data = await res.json()

      if (!res.ok) {
        loginError.value = data.error || 'Login gagal!'
        isLoading.value = false
        throw new Error(data.error || 'Login gagal')
      }

      currentUser.value = data.user
      token.value = data.token
      localStorage.setItem('simtah_user', JSON.stringify(data.user))
      localStorage.setItem('simtah_token', data.token)
      isLoading.value = false
      return data.user
    } catch (err) {
      loginError.value = err.message
      isLoading.value = false
      throw err
    }
  }

  function logout() {
    currentUser.value = null
    token.value = null
    localStorage.removeItem('simtah_user')
    localStorage.removeItem('simtah_token')
  }

  async function register(data) {
    isLoading.value = true
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const resData = await res.json()

      if (!res.ok) {
        isLoading.value = false
        throw new Error(resData.error || 'Registrasi gagal')
      }

      isLoading.value = false
      return true
    } catch (err) {
      isLoading.value = false
      throw err
    }
  }

  return {
    currentUser,
    token,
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
