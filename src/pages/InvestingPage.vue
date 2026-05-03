<template>
  <div>
    <!-- Page Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800">Halal Investing</h1>
      <p class="text-gray-600 mt-1">Discover Shariah-compliant investment opportunities</p>
    </div>

    <!-- Error State -->
    <div v-if="investingStore.error" class="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
      <div class="flex items-start">
        <svg class="w-5 h-5 text-red-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <h3 class="text-sm font-medium text-red-800">Error loading stocks</h3>
          <p class="text-sm text-red-700 mt-1">{{ investingStore.error }}</p>
        </div>
      </div>
    </div>

    <!-- Search and Controls -->
    <div class="mb-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <!-- Search Input -->
        <div class="flex-1 max-w-md">
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              v-model="searchTerm"
              type="text"
              placeholder="Search by symbol or company name..."
              class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              @input="handleSearch"
            />
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-3">
          <!-- Refresh Button -->
          <button
            @click="refreshStocks"
            :disabled="investingStore.loading"
            class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:ring-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg
              class="w-4 h-4 mr-2"
              :class="{ 'animate-spin': investingStore.loading }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>

          <!-- Enrich Data Button -->
          <button
            v-if="!investingStore.enrichmentProgress.isEnriching"
            @click="enrichCurrentPage"
            :disabled="investingStore.loading || investingStore.enrichmentProgress.isEnriching"
            class="inline-flex items-center px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 focus:ring-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Load Prices
          </button>
        </div>
      </div>

      <!-- Enrichment Progress -->
      <div v-if="investingStore.enrichmentProgress.isEnriching" class="mt-4">
        <div class="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Loading financial data...</span>
          <span>{{ investingStore.enrichmentProgress.current }} / {{ investingStore.enrichmentProgress.total }}</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2">
          <div
            class="bg-teal-600 h-2 rounded-full transition-all duration-300"
            :style="{ width: `${(investingStore.enrichmentProgress.current / investingStore.enrichmentProgress.total) * 100}%` }"
          ></div>
        </div>
        <p class="text-xs text-gray-500 mt-2">
          This may take a few minutes due to API rate limits. Please be patient.
        </p>
      </div>

      <!-- Stats -->
      <div v-if="investingStore.hasStocks" class="mt-4 pt-4 border-t border-gray-200">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p class="text-sm text-gray-600">Total Stocks</p>
            <p class="text-lg font-semibold text-gray-900">{{ investingStore.computedTotal }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">In Watchlist</p>
            <p class="text-lg font-semibold text-teal-600">{{ investingStore.watchlist.length }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Current Page</p>
            <p class="text-lg font-semibold text-gray-900">{{ investingStore.currentPage }} / {{ investingStore.totalPages }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Showing</p>
            <p class="text-lg font-semibold text-gray-900">{{ investingStore.paginatedStocks.length }} stocks</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Stock Table -->
    <div class="mb-6">
      <StockTable
        :stocks="investingStore.paginatedStocks"
        :loading="investingStore.loading"
        :sort-by="investingStore.sortBy"
        :sort-order="investingStore.sortOrder"
        :is-in-watchlist="investingStore.isInWatchlist"
        @sort="handleSort"
        @toggle-favorite="handleToggleFavorite"
      />
    </div>

    <!-- Pagination -->
    <div v-if="investingStore.totalPages > 1" class="flex items-center justify-between">
      <div class="text-sm text-gray-600">
        Showing page {{ investingStore.currentPage }} of {{ investingStore.totalPages }}
      </div>
      <div class="flex gap-2">
        <button
          @click="investingStore.previousPage()"
          :disabled="investingStore.isFirstPage"
          class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>
        <button
          @click="investingStore.nextPage()"
          :disabled="investingStore.isLastPage"
          class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Watchlist Section -->
    <div v-if="investingStore.watchlist.length > 0" class="mt-8">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">My Watchlist</h2>
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="item in investingStore.watchlist"
            :key="item.symbol"
            class="border border-gray-200 rounded-lg p-4 hover:border-teal-500 transition-colors"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h3 class="font-semibold text-gray-900">{{ item.symbol }}</h3>
                <p class="text-sm text-gray-600 mt-1">{{ item.name }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ item.exchange }}</p>
              </div>
              <button
                @click="removeFromWatchlist(item.symbol)"
                class="text-gray-400 hover:text-red-600 transition-colors"
                title="Remove from watchlist"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useInvestingStore } from '../stores/investing'
import StockTable from '../components/investing/StockTable.vue'

const investingStore = useInvestingStore()
const searchTerm = ref('')
let searchTimeout = null

/**
 * Load initial data
 */
onMounted(async () => {
  await Promise.all([
    investingStore.fetchCompliantStocks(),
    investingStore.fetchWatchlist()
  ])
})

/**
 * Handle search with debounce
 */
function handleSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    investingStore.applySearch(searchTerm.value)
  }, 300)
}

/**
 * Refresh stocks data
 */
async function refreshStocks() {
  searchTerm.value = ''
  investingStore.clearSearch()
  await investingStore.fetchCompliantStocks()
}

/**
 * Enrich current page stocks with financial data
 */
async function enrichCurrentPage() {
  await investingStore.enrichCurrentPage()
}

/**
 * Handle column sorting
 */
function handleSort(field) {
  investingStore.sortStocks(field)
}

/**
 * Handle toggle favorite/watchlist
 * Uses optimistic updates - star changes immediately
 */
async function handleToggleFavorite(stock) {
  try {
    await investingStore.toggleWatchlist(stock)
  } catch (error) {
    console.error('Failed to toggle watchlist:', error)
    // Error is already handled in store with rollback
    // The UI will automatically revert to previous state
  }
}

/**
 * Remove from watchlist
 * Uses optimistic updates - item disappears immediately
 */
async function removeFromWatchlist(symbol) {
  // Create a temporary stock object for the toggle function
  const stock = investingStore.watchlist.find(item => item.symbol === symbol)
  if (stock) {
    await handleToggleFavorite(stock)
  }
}
</script>
