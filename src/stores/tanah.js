import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useTanahStore = defineStore('tanah', () => {
  const tanahData = ref([])
  const isLoading = ref(false)

  async function fetchTanah() {
    isLoading.value = true
    try {
      const res = await fetch('http://localhost:3000/api/tanah')
      if (res.ok) {
        tanahData.value = await res.json()
      }
    } catch (e) {
      console.error('Error fetching tanah:', e)
    } finally {
      isLoading.value = false
    }
  }

  async function getTanahById(id) {
    try {
      const res = await fetch(`http://localhost:3000/api/tanah/${id}`)
      if (res.ok) {
        return await res.json()
      }
    } catch (e) {
      console.error('Error fetching detail tanah:', e)
    }
    return null
  }

  return { tanahData, isLoading, fetchTanah, getTanahById }
})
