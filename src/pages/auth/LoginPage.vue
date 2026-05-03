<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-teal-900 p-6"
  >
    <div class="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
      <div class="bg-white rounded-[2rem] shadow-2xl p-8 md:p-12">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800 mb-2 text-center">HalalPal</h1>
          <h2 class="text-sm font-semibold text-gray-700 mb-1 text-center">Welcome back</h2>
          <p class="text-sm text-gray-500 text-center">Sign in to your account</p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-5">
          <div
            v-if="errorMessage"
            class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm"
          >
            {{ errorMessage }}
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              id="email"
              v-model="email"
              type="email"
              placeholder="you@example.com"
              required
              class="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <label for="password" class="block text-sm font-medium text-gray-700"
                >Password</label
              >
              <router-link
                :to="{ name: 'forgot-password' }"
                class="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Forgot password?
              </router-link>
            </div>
            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="Enter your password"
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
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Don't have an account?
            <router-link
              :to="{ name: 'signup' }"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign up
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
          <h2 class="text-4xl md:text-5xl font-bold mb-3">Welcome back to your Halal Hub</h2>
          <p class="text-lg text-gray-300">Track your finances with trust and clarity.</p>
        </div>

        <div class="space-y-4">
          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Secure & Private</h3>
            <p class="text-sm text-gray-300">Your financial data is encrypted and safe.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Shariah-Compliant</h3>
            <p class="text-sm text-gray-300">Built with Islamic principles at its core.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Always Improving</h3>
            <p class="text-sm text-gray-300">Regular updates and new features.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  errorMessage.value = ''

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  loading.value = true

  try {
    await authStore.login(email.value, password.value)
    await router.push({ name: 'dashboard' })
  } catch (error) {
    errorMessage.value =
      error.response?.data?.detail || 'Login failed. Please check your credentials.'
  } finally {
    loading.value = false
  }
}
</script>
