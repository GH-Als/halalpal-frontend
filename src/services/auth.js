import api from './api'

export const authService = {
  async signup(email, password, fullName) {
    const response = await api.post('/api/auth/signup', {
      email,
      password,
      full_name: fullName,
    })
    return response.data
  },

  async login(email, password) {
    const response = await api.post('/api/auth/login', {
      email,
      password,
    })
    return response.data
  },

  async logout() {
    const response = await api.post('/api/auth/logout')
    return response.data
  },

  async getCurrentUser() {
    const response = await api.get('/api/auth/me')
    return response.data
  },

  async refreshToken(refreshToken) {
    const response = await api.post('/api/auth/refresh', {
      refresh_token: refreshToken,
    })
    return response.data
  },

  async forgotPassword(email) {
    const response = await api.post('/api/auth/forgot-password', {
      email,
    })
    return response.data
  },

  async resetPassword(token, password, confirmPassword) {
    const response = await api.post(
      '/api/auth/reset-password',
      {
        password,
        confirm_password: confirmPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )
    return response.data
  },
}
