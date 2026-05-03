<template>
  <div>
    <!-- Page Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800">Transactions</h1>
      <p class="text-gray-600 mt-1">View and manage your financial transactions</p>
    </div>

    <!-- Syncing Message -->
    <div v-if="bankingStore.hasSyncingConnection && !transactionsStore.loading" class="bg-blue-50 border border-blue-200 text-blue-700 px-6 py-4 rounded-2xl mb-6">
      <div class="flex items-center gap-3">
        <svg class="w-5 h-5 flex-shrink-0 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span><strong>Syncing transactions...</strong> Your transactions are being synced from your bank. This page will automatically refresh when complete.</span>
      </div>
    </div>

    <!-- Error Message -->
    <div v-else-if="transactionsStore.error" class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6">
      <div class="flex items-center gap-3">
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ transactionsStore.error }}</span>
      </div>
    </div>

    <!-- Summary Cards -->
    <div v-if="!transactionsStore.summaryLoading && transactionsStore.summary" class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      <!-- Total Income -->
      <div class="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-sm p-6 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-green-100 text-sm font-medium">Total Income</p>
            <p class="text-3xl font-bold mt-2">
              {{ formatCurrency(transactionsStore.summary.total_income) }}
            </p>
          </div>
          <div class="bg-white bg-opacity-20 rounded-full p-3">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Total Expenses -->
      <div class="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl shadow-sm p-6 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-red-100 text-sm font-medium">Total Expenses</p>
            <p class="text-3xl font-bold mt-2">
              {{ formatCurrency(transactionsStore.summary.total_expenses) }}
            </p>
          </div>
          <div class="bg-white bg-opacity-20 rounded-full p-3">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Net Amount -->
      <div class="bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl shadow-sm p-6 text-white">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-teal-100 text-sm font-medium">Net Amount</p>
            <p class="text-3xl font-bold mt-2">
              {{ formatCurrency(transactionsStore.summary.net_amount) }}
            </p>
          </div>
          <div class="bg-white bg-opacity-20 rounded-full p-3">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <TransactionFilters
      :filters="transactionsStore.filters"
      @apply="handleApplyFilters"
      @clear="handleClearFilters"
    />

    <!-- Transactions Table -->
    <TransactionTable
      :transactions="transactionsStore.transactions"
      :loading="transactionsStore.loading"
      @update-category="handleUpdateCategory"
      @delete="handleDelete"
    />

    <!-- Pagination -->
    <div v-if="transactionsStore.hasTransactions && !transactionsStore.loading" class="mt-6 flex items-center justify-between bg-white rounded-2xl shadow-sm px-6 py-4">
      <div class="text-sm text-gray-600">
        Showing {{ transactionsStore.transactions.length }} of {{ transactionsStore.pagination.total }} transactions
      </div>

      <div class="flex items-center gap-2">
        <button
          @click="transactionsStore.previousPage()"
          :disabled="transactionsStore.isFirstPage"
          class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        <div class="px-4 py-2 text-sm font-medium text-gray-700">
          Page {{ transactionsStore.currentPage }} of {{ transactionsStore.totalPages }}
        </div>

        <button
          @click="transactionsStore.nextPage()"
          :disabled="transactionsStore.isLastPage"
          class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, watch, onUnmounted } from 'vue'
import { useTransactionsStore } from '../stores/transactions'
import { useBankingStore } from '../stores/banking'
import TransactionFilters from '../components/transactions/TransactionFilters.vue'
import TransactionTable from '../components/transactions/TransactionTable.vue'

const transactionsStore = useTransactionsStore()
const bankingStore = useBankingStore()

onMounted(async () => {
  // Fetch transactions and summary on mount
  await Promise.all([
    transactionsStore.fetchTransactions(),
    transactionsStore.fetchSummary()
  ])

  // Fetch banking connections to check sync status
  await bankingStore.fetchConnections()

  // Start polling if already syncing
  if (bankingStore.hasSyncingConnection) {
    console.log('TransactionsPage: Sync in progress, starting polling')
    bankingStore.startSyncPolling()
  }
})

// Watch for sync completion and auto-refresh transactions
watch(
  () => bankingStore.hasSyncingConnection,
  async (isSyncing, wasSyncing) => {
    // If was syncing and now not syncing, sync just completed
    if (wasSyncing && !isSyncing) {
      console.log('TransactionsPage: Sync completed, refreshing transactions')

      // Wait a moment for database to be fully updated
      setTimeout(async () => {
        await Promise.all([
          transactionsStore.fetchTransactions(),
          transactionsStore.fetchSummary()
        ])
      }, 1000)
    }
  }
)

onUnmounted(() => {
  // Clean up polling if component unmounts
  bankingStore.stopSyncPolling()
})

async function handleApplyFilters(filters) {
  await transactionsStore.applyFilters(filters)
  // Also update summary with new date filters
  if (filters.start_date || filters.end_date) {
    await transactionsStore.fetchSummary({
      start_date: filters.start_date,
      end_date: filters.end_date
    })
  }
}

async function handleClearFilters() {
  await transactionsStore.clearFilters()
  // Reset summary to default (current month)
  await transactionsStore.fetchSummary()
}

async function handleUpdateCategory({ id, category }) {
  try {
    await transactionsStore.updateTransactionCategory(id, category)
  } catch (error) {
    console.error('Failed to update category:', error)
  }
}

async function handleDelete(id) {
  try {
    await transactionsStore.deleteTransaction(id)
    // Refetch summary after deletion
    await transactionsStore.fetchSummary()
  } catch (error) {
    console.error('Failed to delete transaction:', error)
  }
}

function formatCurrency(amount) {
  const num = parseFloat(amount || 0)
  return num.toLocaleString('en-AE', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' AED'
}
</script>
