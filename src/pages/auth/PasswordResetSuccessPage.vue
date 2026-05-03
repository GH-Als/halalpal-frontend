<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-700 via-zinc-800 to-teal-900 p-6"
  >
    <div class="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
      <div class="bg-white rounded-[2rem] shadow-2xl p-8 md:p-12">
        <div class="mb-8 text-center">
          <div class="mb-4 flex justify-center">
            <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <svg
                class="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M5 13l4 4L19 7"
                ></path>
              </svg>
            </div>
          </div>
          <h1 class="text-2xl font-bold text-gray-800 mb-2">Password Reset Successful</h1>
          <p class="text-sm text-gray-500">
            Your password has been successfully reset. You can now sign in with your new password.
          </p>
        </div>

        <div class="space-y-4">
          <router-link
            :to="{ name: 'login' }"
            class="block w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-2xl transition text-center"
          >
            Go to Sign In
          </router-link>

          <div class="text-center">
            <p class="text-sm text-gray-600">
              Need help?
              <router-link
                :to="{ name: 'forgot-password' }"
                class="text-blue-600 hover:text-blue-700 font-medium"
              >
                Reset password again
              </router-link>
            </p>
          </div>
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
          <h2 class="text-4xl md:text-5xl font-bold mb-3">You're All Set!</h2>
          <p class="text-lg text-gray-300">Your account is secure and ready to use.</p>
        </div>

        <div class="space-y-4">
          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Password Updated</h3>
            <p class="text-sm text-gray-300">Your new password has been saved securely.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Sign In Now</h3>
            <p class="text-sm text-gray-300">Use your new password to access your account.</p>
          </div>

          <div class="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
            <h3 class="text-lg font-semibold mb-1">Stay Secure</h3>
            <p class="text-sm text-gray-300">
              Remember to keep your password safe and don't share it with anyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// This is a simple success page with no logic needed
</script>
