import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from 'src/services/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const accessToken = ref(localStorage.getItem('access_token') || null)
  const refreshToken = ref(localStorage.getItem('refresh_token') || null)

  const isAuthenticated = computed(() => !!accessToken.value && !!user.value)

  async function signup(email, password, fullName) {
    const data = await authService.signup(email, password, fullName)

    user.value = data.user
    accessToken.value = data.session.access_token
    refreshToken.value = data.session.refresh_token

    localStorage.setItem('access_token', data.session.access_token)
    localStorage.setItem('refresh_token', data.session.refresh_token)
    localStorage.setItem('user', JSON.stringify(data.user))

    return data
  }

  async function login(email, password) {
    const data = await authService.login(email, password)

    user.value = data.user
    accessToken.value = data.session.access_token
    refreshToken.value = data.session.refresh_token

    localStorage.setItem('access_token', data.session.access_token)
    localStorage.setItem('refresh_token', data.session.refresh_token)
    localStorage.setItem('user', JSON.stringify(data.user))

    return data
  }

  async function logout() {
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout API call failed:', error)
    } finally {
      user.value = null
      accessToken.value = null
      refreshToken.value = null

      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
    }
  }

  async function getCurrentUser() {
    if (!accessToken.value) {
      throw new Error('No access token available')
    }

    const userData = await authService.getCurrentUser()
    user.value = userData
    localStorage.setItem('user', JSON.stringify(userData))

    return userData
  }

  async function refreshAccessToken() {
    if (!refreshToken.value) {
      throw new Error('No refresh token available')
    }

    const data = await authService.refreshToken(refreshToken.value)

    accessToken.value = data.access_token
    if (data.refresh_token) {
      refreshToken.value = data.refresh_token
    }

    localStorage.setItem('access_token', data.access_token)
    if (data.refresh_token) {
      localStorage.setItem('refresh_token', data.refresh_token)
    }

    return data
  }

  function initAuth() {
    const storedToken = localStorage.getItem('access_token')
    const storedRefreshToken = localStorage.getItem('refresh_token')
    const storedUser = localStorage.getItem('user')

    if (storedToken && storedRefreshToken && storedUser) {
      accessToken.value = storedToken
      refreshToken.value = storedRefreshToken
      user.value = JSON.parse(storedUser)
    }
  }

  async function forgotPassword(email) {
    const data = await authService.forgotPassword(email)
    return data
  }

  async function resetPassword(token, password, confirmPassword) {
    const data = await authService.resetPassword(token, password, confirmPassword)
    return data
  }

  initAuth()

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated,
    signup,
    login,
    logout,
    getCurrentUser,
    refreshAccessToken,
    forgotPassword,
    resetPassword,
  }
})
