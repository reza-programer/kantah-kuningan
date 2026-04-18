import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const savedTheme = localStorage.getItem('simtah_theme') || 'dark'
  const theme = ref(savedTheme)

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t)
    localStorage.setItem('simtah_theme', t)
  }

  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  // Apply on change
  watch(theme, (t) => applyTheme(t), { immediate: true })

  return { theme, toggleTheme }
})
