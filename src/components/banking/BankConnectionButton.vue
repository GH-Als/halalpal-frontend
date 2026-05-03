<template>
  <div class="bg-white rounded-2xl shadow-sm p-6">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h3 class="text-lg font-semibold text-gray-800">Bank Connection</h3>
        <p class="text-sm text-gray-600 mt-1">
          Connect your bank account to automatically sync transactions
        </p>
      </div>
    </div>

    <!-- LEAN_MB1 Connection Status - Syncing -->
    <div v-if="isLeanMb1Syncing" class="mb-4 p-4 border-2 border-blue-200 bg-blue-50 rounded-xl">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex items-center space-x-2 mb-2">
            <div class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span class="font-semibold text-gray-800">{{ leanMb1Connection.bank_name }}</span>
            <span class="text-xs px-2 py-0.5 bg-blue-200 text-blue-800 rounded-full">
              Syncing...
            </span>
          </div>
          <p class="text-xs text-blue-600">Syncing transactions from your bank account...</p>
        </div>
        <svg class="w-5 h-5 animate-spin text-blue-600" fill="none" viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      </div>
    </div>

    <!-- LEAN_MB1 Connection Status - Connected -->
    <div
      v-else-if="isLeanMb1Connected"
      class="mb-4 p-4 border-2 border-green-200 bg-green-50 rounded-xl"
    >
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <div class="flex items-center space-x-2 mb-2">
            <div class="w-2 h-2 bg-green-500 rounded-full"></div>
            <span class="font-semibold text-gray-800">{{ leanMb1Connection.bank_name }}</span>
            <span class="text-xs px-2 py-0.5 bg-green-200 text-green-800 rounded-full">
              {{ leanMb1Connection.status }}
            </span>
          </div>
          <p v-if="leanMb1Connection.last_synced_at" class="text-xs text-gray-600">
            Last synced: {{ formatSyncTime(leanMb1Connection.last_synced_at) }}
          </p>
          <p v-else class="text-xs text-gray-500">Not synced yet</p>
        </div>
        <button
          @click="handleDisconnect(leanMb1Connection.id)"
          class="ml-4 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
        >
          Disconnect
        </button>
      </div>
    </div>

    <!-- No Connection or Disconnected -->
    <div v-else class="mb-4">
      <div class="flex items-center space-x-2 text-sm">
        <div class="w-2 h-2 bg-gray-400 rounded-full"></div>
        <span class="text-gray-600">
          {{
            leanMb1Connection && leanMb1Connection.status === 'failed'
              ? 'Connection failed - Click to reconnect'
              : 'No bank connected'
          }}
        </span>
      </div>
      <p
        v-if="leanMb1Connection && leanMb1Connection.status === 'disconnected'"
        class="text-xs text-gray-500 mt-1"
      >
        Previously connected - Click to reconnect
      </p>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-wrap gap-3">
      <!-- Connect/Reconnect Bank Button - Only show if not actively connected -->
      <button
        v-if="!isLeanMb1Connected"
        @click="handleConnectBank"
        :disabled="isConnecting"
        class="px-4 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
      >
        <svg
          v-if="!isConnecting"
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span>
          {{
            isConnecting
              ? 'Connecting...'
              : leanMb1Connection &&
                  (leanMb1Connection.status === 'failed' ||
                    leanMb1Connection.status === 'disconnected')
                ? 'Reconnect Bank'
                : 'Connect Bank'
          }}
        </span>
      </button>

      <!-- Sync Button - Only show if LEAN_MB1 is connected -->
      <button
        v-if="isLeanMb1Connected"
        @click="handleSyncLeanMb1"
        :disabled="isSyncing"
        class="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
      >
        <svg
          v-if="!isSyncing"
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span>{{ isSyncing ? 'Syncing...' : 'Sync Now' }}</span>
      </button>

      <!-- Manage Connections Button - Show if there are other connections -->
      <button
        v-if="hasActiveConnection && activeConnections.length > 1"
        @click="showConnectionsModal = true"
        class="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors flex items-center space-x-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        <span>Manage Other Banks</span>
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
      <p class="text-sm text-red-700">{{ error }}</p>
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="mt-4 p-3 bg-green-50 border border-green-200 rounded-xl">
      <p class="text-sm text-green-700">{{ successMessage }}</p>
    </div>

    <!-- Sync Result -->
    <div
      v-if="lastSyncResult && showSyncResult"
      class="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl"
    >
      <div class="flex items-start justify-between">
        <div>
          <p class="text-sm font-medium text-blue-900">Sync Complete</p>
          <p class="text-xs text-blue-700 mt-1">
            {{ lastSyncResult.accounts_synced }} accounts,
            {{ lastSyncResult.transactions_synced }} transactions synced
          </p>
        </div>
        <button @click="showSyncResult = false" class="text-blue-500 hover:text-blue-700">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>

    <!-- Connections Modal -->
    <div
      v-if="showConnectionsModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      @click.self="showConnectionsModal = false"
    >
      <div
        class="bg-white rounded-2xl shadow-xl max-w-lg w-full flex flex-col max-h-[90vh] md:max-h-[80vh]"
      >
        <!-- Fixed Header -->
        <div
          class="flex items-center justify-between p-6 pb-4 border-b border-gray-100 flex-shrink-0"
        >
          <h3 class="text-lg font-semibold text-gray-800">Bank Connections</h3>
          <button @click="showConnectionsModal = false" class="text-gray-500 hover:text-gray-700">
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
          </button>
        </div>

        <!-- Scrollable Content -->
        <div class="overflow-y-auto flex-1 p-6 pt-4">
          <div class="space-y-3">
            <div
              v-for="connection in connections"
              :key="connection.id"
              class="flex items-center justify-between p-4 border border-gray-200 rounded-xl"
            >
              <div>
                <p class="font-medium text-gray-800">{{ connection.bank_name }}</p>
                <p class="text-xs text-gray-500">
                  Status:
                  <span :class="getStatusClass(connection.status)">{{ connection.status }}</span>
                </p>
              </div>
              <button
                @click="handleDisconnect(connection.id)"
                class="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBankingStore } from '../../stores/banking'
import { storeToRefs } from 'pinia'

const bankingStore = useBankingStore()
const {
  connections,
  hasActiveConnection,
  activeConnections,
  isConnecting,
  isSyncing,
  lastSyncTime,
  lastSyncResult,
  error: storeError,
} = storeToRefs(bankingStore)

const error = ref(null)
const successMessage = ref(null)
const showSyncResult = ref(false)
const showConnectionsModal = ref(false)

// Computed property to get LEAN_MB1/MB2 connection
// Check for both LEAN_MB1 and LEANMB1_SAU (sandbox identifier) and MB2 variants
const leanMb1Connection = computed(() => {
  return (
    bankingStore.getConnectionByBankIdentifier('LEANMB1_SAU') ||
    bankingStore.getConnectionByBankIdentifier('LEANMB2_SAU') ||
    bankingStore.getConnectionByBankIdentifier('LEAN_MB1') ||
    bankingStore.getConnectionByBankIdentifier('LEAN_MB2')
  )
})

// Check if LEAN_MB1 is actively connected
const isLeanMb1Connected = computed(() => {
  return leanMb1Connection.value && leanMb1Connection.value.status === 'active'
})

// Check if LEAN_MB1 is syncing
const isLeanMb1Syncing = computed(() => {
  return leanMb1Connection.value && leanMb1Connection.value.status === 'syncing'
})

const handleConnectBank = async () => {
  error.value = null
  successMessage.value = null

  // Check if LEAN_MB1/MB2 is already connected (check all identifiers)
  const existingConnection =
    bankingStore.getConnectionByBankIdentifier('LEANMB1_SAU') ||
    bankingStore.getConnectionByBankIdentifier('LEANMB2_SAU') ||
    bankingStore.getConnectionByBankIdentifier('LEAN_MB1') ||
    bankingStore.getConnectionByBankIdentifier('LEAN_MB2')

  if (existingConnection) {
    if (existingConnection.status === 'active') {
      error.value =
        'This bank is already connected. Use the Manage button to view or disconnect it.'
      setTimeout(() => {
        error.value = null
      }, 5000)
      return
    }
    // If connection exists but is disconnected or failed, allow reconnection
    // Fall through to connect logic
  }

  try {
    const result = await bankingStore.connectBank('LEAN_MB1')

    // Refresh connections to get the updated list with actual bank_identifier
    await bankingStore.fetchConnections()
    await bankingStore.fetchConnectionStatus()

    successMessage.value = 'Bank connected successfully!'

    // Show sync result if available
    if (result.sync) {
      showSyncResult.value = true
      setTimeout(() => {
        showSyncResult.value = false
      }, 10000)
    }

    setTimeout(() => {
      successMessage.value = null
    }, 5000)
  } catch (err) {
    error.value = storeError.value || err.message || 'Failed to connect bank'
    setTimeout(() => {
      error.value = null
    }, 5000)
  }
}

const handleSync = async () => {
  error.value = null
  showSyncResult.value = false

  try {
    await bankingStore.syncAllConnections()
    showSyncResult.value = true
    setTimeout(() => {
      showSyncResult.value = false
    }, 10000)
  } catch (err) {
    error.value = 'Failed to sync bank data'
    setTimeout(() => {
      error.value = null
    }, 5000)
  }
}

const handleSyncLeanMb1 = async () => {
  error.value = null
  showSyncResult.value = false

  if (!leanMb1Connection.value) {
    error.value = 'No bank connection found'
    return
  }

  try {
    await bankingStore.syncBankData(leanMb1Connection.value.id)
    showSyncResult.value = true
    setTimeout(() => {
      showSyncResult.value = false
    }, 10000)
  } catch (err) {
    error.value = 'Failed to sync bank data'
    setTimeout(() => {
      error.value = null
    }, 5000)
  }
}

const handleDisconnect = async (connectionId) => {
  if (!confirm('Are you sure you want to disconnect this bank?')) {
    return
  }

  try {
    await bankingStore.disconnectBank(connectionId)
    successMessage.value = 'Bank disconnected successfully'
    setTimeout(() => {
      successMessage.value = null
    }, 5000)
  } catch (err) {
    error.value = 'Failed to disconnect bank'
    setTimeout(() => {
      error.value = null
    }, 5000)
  }
}

const formatSyncTime = (timestamp) => {
  if (!timestamp) return 'Never'
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
  return `${days} day${days > 1 ? 's' : ''} ago`
}

const getStatusClass = (status) => {
  switch (status) {
    case 'active':
      return 'text-green-600 font-medium'
    case 'pending':
      return 'text-yellow-600 font-medium'
    case 'disconnected':
      return 'text-gray-600 font-medium'
    case 'failed':
      return 'text-red-600 font-medium'
    default:
      return 'text-gray-600'
  }
}

onMounted(async () => {
  try {
    console.log('BankConnectionButton: Fetching connections...')
    await bankingStore.fetchConnections()
    console.log('BankConnectionButton: Connections fetched:', connections.value)

    await bankingStore.fetchConnectionStatus()
    console.log('BankConnectionButton: Connection status:', bankingStore.connectionStatus)

    // Check LEAN_MB1/MB2 specifically
    const lean = leanMb1Connection.value
    console.log('BankConnectionButton: Lean bank connection:', lean)

    // Start polling if any connection is syncing
    if (bankingStore.hasSyncingConnection) {
      console.log('BankConnectionButton: Syncing connection detected, starting polling')
      bankingStore.startSyncPolling()
    }
  } catch (error) {
    console.error('BankConnectionButton: Error loading connections:', error)
    error.value = 'Failed to load bank connections. Please refresh the page.'
  }
})
</script>
