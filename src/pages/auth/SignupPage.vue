<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-teal-900 p-6"
  >
    <div class="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
      <div class="bg-white rounded-[2rem] shadow-2xl p-8 md:p-12">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800 mb-2 text-center">HalalPal</h1>
          <h2 class="text-sm font-semibold text-gray-700 mb-1 text-center">Create your account</h2>
          <p class="text-sm text-gray-500 text-center">Start with your essentials.</p>
        </div>

        <form @submit.prevent="handleSignup" class="space-y-5">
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
            <label for="password" class="block text-sm font-medium text-gray-700 mb-2"
              >Password</label
            >
            <input
              id="password"
              v-model="password"
              type="password"
              placeholder="Create a secure password"
              required
              minlength="8"
              class="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            />
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2"
              >Confirm password</label
            >
            <input
              id="confirmPassword"
              v-model="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              required
              class="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-2xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Already have an account?
            <router-link
              :to="{ name: 'login' }"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign in
            </router-link>
          </p>
        </div>
      </div>

      <div class="block text-white">
        <div class="mb-8">
          <div
            class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
          >
            <span class="w-2 h-2 bg-green-400 rounded-full"></span>
            <span class="text-sm font-medium">HalalPal</span>
          </div>
          <h2 class="text-4xl md:text-5xl font-bold mb-3">Create your Halal Hub</h2>
          <p class="text-lg text-gray-300">Designed for clarity and trust.</p>
        </div>

        <div class="space-y-4">
          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Personal Dashboard</h3>
            <p class="text-sm text-gray-300">All essentials in one view.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Ethical Insights</h3>
            <p class="text-sm text-gray-300">Sharia screens made simple.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Zakat Planning</h3>
            <p class="text-sm text-gray-300">Accurate and easy to track.</p>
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
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')

async function handleSignup() {
  errorMessage.value = ''

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  loading.value = true

  try {
    await authStore.signup(email.value, password.value, email.value.split('@')[0])
    await router.push({ name: 'dashboard' })
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || 'Signup failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
