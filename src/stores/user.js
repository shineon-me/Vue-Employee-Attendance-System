import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginApi, getUserInfoApi } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token') || '')

  const isLoggedIn = computed(() => !!token.value && !!user.value)

  async function login(username, password) {
    try {
      const response = await loginApi(username, password)
      if (response.success) {
        token.value = response.data.token
        localStorage.setItem('token', token.value)
        user.value = response.data.user
        return true
      }
      return false
    } catch (error) {
      console.error('Login failed:', error)
      return false
    }
  }

  async function fetchUserInfo() {
    if (token.value) {
      try {
        const response = await getUserInfoApi()
        if (response.success) {
          user.value = response.data
          return true
        }
      } catch (error) {
        console.error('Failed to get user info:', error)
      }
    }
    return false
  }

  function logout() {
    user.value = null
    token.value = ''
    localStorage.removeItem('token')
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    fetchUserInfo,
    logout
  }
})
