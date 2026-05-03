<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-teal-900 p-6"
  >
    <div class="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
      <div class="bg-white rounded-[2rem] shadow-2xl p-8 md:p-12">
        <div class="mb-8">
          <h1 class="text-2xl font-bold text-gray-800 mb-2 text-center">HalalPal</h1>
          <h2 class="text-sm font-semibold text-gray-700 mb-1 text-center">Forgot Password</h2>
          <p class="text-sm text-gray-500 text-center">
            Enter your email to receive a password reset link
          </p>
        </div>

        <form v-if="!emailSent" @submit.prevent="handleForgotPassword" class="space-y-5">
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

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-2xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ loading ? 'Sending...' : 'Send Reset Link' }}
          </button>
        </form>

        <div
          v-else
          class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-2xl text-sm"
        >
          <p class="font-semibold mb-2">Check your email</p>
          <p>
            If an account exists with this email, you will receive a password reset link shortly.
            Please check your inbox and spam folder.
          </p>
        </div>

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
          <h2 class="text-4xl md:text-5xl font-bold mb-3">Reset Your Password</h2>
          <p class="text-lg text-gray-300">Securely regain access to your account.</p>
        </div>

        <div class="space-y-4">
          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Quick & Easy</h3>
            <p class="text-sm text-gray-300">Reset your password in just a few clicks.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Secure Process</h3>
            <p class="text-sm text-gray-300">Your account security is our top priority.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Email Verification</h3>
            <p class="text-sm text-gray-300">Secure link sent directly to your email.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from 'stores/auth'

const authStore = useAuthStore()

const email = ref('')
const loading = ref(false)
const errorMessage = ref('')
const emailSent = ref(false)

async function handleForgotPassword() {
  errorMessage.value = ''
  loading.value = true

  try {
    await authStore.forgotPassword(email.value)
    emailSent.value = true
  } catch (error) {
    errorMessage.value =
      error.response?.data?.detail || 'Failed to send reset link. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>
