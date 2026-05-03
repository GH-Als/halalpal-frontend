<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-teal-900 p-6"
  >
    <div class="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
      <div class="bg-white rounded-[2rem] shadow-2xl p-8 md:p-12">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800 mb-2 text-center">HalalPal</h1>
          <h2 class="text-sm font-semibold text-gray-700 mb-1 text-center">Reset Password</h2>
          <p class="text-sm text-gray-500 text-center">Enter your new password</p>
        </div>

        <form @submit.prevent="handleResetPassword" class="space-y-5">
          <div
            v-if="errorMessage"
            class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm"
          >
            {{ errorMessage }}
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 mb-2"
              >New Password</label
            >
            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="Enter new password"
              required
              minlength="8"
              class="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            />
            <p class="text-xs text-gray-500 mt-1">Minimum 8 characters</p>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2"
              >Confirm New Password</label
            >
            <input
              id="confirmPassword"
              v-model="confirmPassword"
              type="password"
              placeholder="Confirm new password"
              required
              minlength="8"
              class="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-2xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Resetting Password...' : 'Reset Password' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Remember your password?
            <router-link
              :to="{ name: 'login' }"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign in
            </router-link>
          </p>
        </div>
      </div>

      <div class="hidden md:block text-white">
        <div class="mb-8">
          <div
            class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
          >
            <span class="w-2 h-2 bg-green-400 rounded-full"></span>
            <span class="text-sm font-medium">HalalPal</span>
          </div>
          <h2 class="text-4xl md:text-5xl font-bold mb-3">Create New Password</h2>
          <p class="text-lg text-gray-300">Choose a strong password to secure your account.</p>
        </div>

        <div class="space-y-4">
          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Strong Password</h3>
            <p class="text-sm text-gray-300">Use at least 8 characters for better security.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Secure Reset</h3>
            <p class="text-sm text-gray-300">
              Your password is encrypted and never stored in plain text.
            </p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">One-Time Link</h3>
            <p class="text-sm text-gray-300">
              This reset link expires after use for your security.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
const resetToken = ref('')

onMounted(() => {
  // Extract token from URL hash (Supabase sends it as #access_token=...)
  const hash = window.location.hash
  if (hash) {
    const params = new URLSearchParams(hash.substring(1))
    const token = params.get('access_token')
    if (token) {
      resetToken.value = token
    } else {
      errorMessage.value =
        'Invalid or missing reset token. Please request a new password reset link.'
    }
  } else {
    errorMessage.value = 'Invalid or missing reset token. Please request a new password reset link.'
  }
})

async function handleResetPassword() {
  errorMessage.value = ''

  // Validate passwords match
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (!resetToken.value) {
    errorMessage.value = 'Invalid or missing reset token. Please request a new password reset link.'
    return
  }

  loading.value = true

  try {
    await authStore.resetPassword(resetToken.value, password.value, confirmPassword.value)
    await router.push({ name: 'password-reset-success' })
  } catch (error) {
    errorMessage.value =
      error.response?.data?.detail ||
      'Password reset failed. Please try again or request a new reset link.'
  } finally {
    loading.value = false
  }
}
</script>
