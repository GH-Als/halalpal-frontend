<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800">Settings</h1>
      <p class="text-gray-600 mt-1">Manage your account and preferences</p>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="successMessage" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
      <svg class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="text-sm text-green-800">{{ successMessage }}</p>
      </div>
      <button @click="successMessage = ''" class="text-green-600 hover:text-green-800">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div v-if="errorMessage" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
      <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="text-sm text-red-800">{{ errorMessage }}</p>
      </div>
      <button @click="errorMessage = ''" class="text-red-600 hover:text-red-800">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Bank Connection Section -->
    <div class="mb-6">
      <BankConnectionButton />
    </div>

    <!-- Profile Information -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Profile Information</h3>
          <p class="text-sm text-gray-600">Update your personal details</p>
        </div>
      </div>

      <form @submit.prevent="handleUpdateProfile" class="space-y-4">
        <div>
          <label for="fullName" class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input
            id="fullName"
            v-model="profileForm.fullName"
            type="text"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <input
            id="email"
            v-model="profileForm.email"
            type="email"
            disabled
            class="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
          />
          <p class="text-xs text-gray-500 mt-1">Email cannot be changed</p>
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="profileLoading"
            class="px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ profileLoading ? 'Updating...' : 'Update Profile' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Change Password -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
          <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-800">Change Password</h3>
          <p class="text-sm text-gray-600">Update your password to keep your account secure</p>
        </div>
      </div>

      <form @submit.prevent="handleChangePassword" class="space-y-4">
        <div>
          <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
          <input
            id="currentPassword"
            v-model="passwordForm.currentPassword"
            type="password"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            placeholder="Enter current password"
          />
        </div>

        <div>
          <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
          <input
            id="newPassword"
            v-model="passwordForm.newPassword"
            type="password"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            placeholder="Enter new password"
          />
          <p class="text-xs text-gray-500 mt-1">Must be at least 8 characters with uppercase, lowercase, and numbers</p>
        </div>

        <div>
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
          <input
            id="confirmPassword"
            v-model="passwordForm.confirmPassword"
            type="password"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            placeholder="Confirm new password"
          />
        </div>

        <div class="flex justify-end">
          <button
            type="submit"
            :disabled="passwordLoading"
            class="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ passwordLoading ? 'Changing...' : 'Change Password' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Logout Button -->
    <div class="text-center">
      <button
        @click="handleLogout"
        class="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-red-500 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Logout
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from 'stores/auth'
import BankConnectionButton from '../components/banking/BankConnectionButton.vue'
import api from '../services/api'

const router = useRouter()
const authStore = useAuthStore()

const profileForm = ref({
  fullName: '',
  email: ''
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileLoading = ref(false)
const passwordLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

onMounted(() => {
  if (authStore.user) {
    profileForm.value.fullName = authStore.user.full_name || ''
    profileForm.value.email = authStore.user.email || ''
  }
})

async function handleUpdateProfile() {
  if (!profileForm.value.fullName.trim()) {
    errorMessage.value = 'Full name is required'
    return
  }

  profileLoading.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const response = await api.patch('/api/auth/profile', {
      full_name: profileForm.value.fullName
    })

    // Update the user in auth store and localStorage
    const updatedUser = response.data
    authStore.user = updatedUser
    localStorage.setItem('user', JSON.stringify(updatedUser))

    // Update the form with the new data
    profileForm.value.fullName = updatedUser.full_name || ''
    profileForm.value.email = updatedUser.email || ''

    successMessage.value = 'Profile updated successfully!'
  } catch (error) {
    console.error('Profile update error:', error)
    errorMessage.value = error.response?.data?.detail || 'Failed to update profile'
  } finally {
    profileLoading.value = false
  }
}

async function handleChangePassword() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!passwordForm.value.currentPassword) {
    errorMessage.value = 'Current password is required'
    return
  }

  if (!passwordForm.value.newPassword) {
    errorMessage.value = 'New password is required'
    return
  }

  if (passwordForm.value.newPassword.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (!/[A-Z]/.test(passwordForm.value.newPassword)) {
    errorMessage.value = 'Password must contain at least one uppercase letter'
    return
  }

  if (!/[a-z]/.test(passwordForm.value.newPassword)) {
    errorMessage.value = 'Password must contain at least one lowercase letter'
    return
  }

  if (!/[0-9]/.test(passwordForm.value.newPassword)) {
    errorMessage.value = 'Password must contain at least one number'
    return
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  passwordLoading.value = true

  try {
    await api.post('/api/auth/change-password', {
      current_password: passwordForm.value.currentPassword,
      new_password: passwordForm.value.newPassword
    })

    successMessage.value = 'Password changed successfully!'

    passwordForm.value.currentPassword = ''
    passwordForm.value.newPassword = ''
    passwordForm.value.confirmPassword = ''
  } catch (error) {
    errorMessage.value = error.response?.data?.detail || 'Failed to change password'
  } finally {
    passwordLoading.value = false
  }
}

async function handleLogout() {
  await authStore.logout()
  await router.push({ name: 'login' })
}
</script>
