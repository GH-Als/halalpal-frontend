<template>
  <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
    <!-- Loading State -->
    <div v-if="loading" class="p-12 text-center">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-teal-600"></div>
      <p class="mt-4 text-gray-600">Loading Shariah-compliant stocks...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!loading && stocks.length === 0" class="p-12 text-center">
      <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
      <h3 class="mt-4 text-lg font-semibold text-gray-900">No stocks found</h3>
      <p class="mt-2 text-gray-600">Try adjusting your search or check back later</p>
    </div>

    <!-- Stocks Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr>
            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'symbol')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors"
              >
                Symbol
                <svg v-if="sortBy === 'symbol'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'name')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors"
              >
                Company Name
                <svg v-if="sortBy === 'name'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'price')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors ml-auto"
              >
                Price
                <svg v-if="sortBy === 'price'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'dividendYield')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors ml-auto"
              >
                Dividend Yield
                <svg v-if="sortBy === 'dividendYield'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'peRatio')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors ml-auto"
              >
                P/E Ratio
                <svg v-if="sortBy === 'peRatio'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
              <button
                @click="$emit('sort', 'marketCap')"
                class="flex items-center gap-1 hover:text-teal-600 transition-colors ml-auto"
              >
                Market Cap
                <svg v-if="sortBy === 'marketCap'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    v-if="sortOrder === 'asc'"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 15l7-7 7 7"
                  />
                  <path
                    v-else
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
            </th>
            <th class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
              Favorite
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr
            v-for="stock in stocks"
            :key="stock.symbol"
            class="hover:bg-gray-50 transition-colors"
          >
            <!-- Symbol -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="flex items-center">
                <div>
                  <div class="text-sm font-semibold text-gray-900">{{ stock.symbol }}</div>
                  <div class="text-xs text-gray-500">{{ stock.exchange }}</div>
                </div>
              </div>
            </td>

            <!-- Company Name -->
            <td class="px-6 py-4 text-sm text-gray-900">
              <div class="max-w-xs truncate" :title="stock.name">
                {{ stock.name }}
              </div>
            </td>

            <!-- Price -->
            <td class="px-6 py-4 whitespace-nowrap text-right">
              <span v-if="stock.price !== null" class="text-sm font-medium text-gray-900">
                {{ formatPrice(stock.price, stock.currency) }}
              </span>
              <span v-else class="text-sm text-gray-400">N/A</span>
            </td>

            <!-- Dividend Yield -->
            <td class="px-6 py-4 whitespace-nowrap text-right">
              <span v-if="stock.dividendYield !== null" class="text-sm text-gray-900">
                {{ stock.dividendYield.toFixed(2) }}%
              </span>
              <span v-else class="text-sm text-gray-400">N/A</span>
            </td>

            <!-- P/E Ratio -->
            <td class="px-6 py-4 whitespace-nowrap text-right">
              <span v-if="stock.peRatio !== null" class="text-sm text-gray-900">
                {{ stock.peRatio.toFixed(2) }}
              </span>
              <span v-else class="text-sm text-gray-400">N/A</span>
            </td>

            <!-- Market Cap -->
            <td class="px-6 py-4 whitespace-nowrap text-right">
              <span v-if="stock.marketCap" class="text-sm text-gray-900">
                {{ formatMarketCap(stock.marketCap) }}
              </span>
              <span v-else class="text-sm text-gray-400">N/A</span>
            </td>

            <!-- Favorite -->
            <td class="px-6 py-4 whitespace-nowrap text-center">
              <button
                @click="handleToggleFavorite(stock)"
                :disabled="togglingSymbol === stock.symbol"
                class="transition-all disabled:opacity-70"
                :title="isInWatchlist(stock.symbol) ? 'Remove from watchlist' : 'Add to watchlist'"
              >
                <svg
                  class="w-5 h-5 transition-transform"
                  :class="[
                    isInWatchlist(stock.symbol) ? 'text-yellow-500 fill-current' : 'text-gray-400',
                    togglingSymbol === stock.symbol ? 'animate-pulse scale-110' : ''
                  ]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { formatMarketCap } from '../../services/stockService'

defineProps({
  stocks: {
    type: Array,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  sortBy: {
    type: String,
    default: 'symbol'
  },
  sortOrder: {
    type: String,
    default: 'asc'
  },
  isInWatchlist: {
    type: Function,
    required: true
  }
})

const emit = defineEmits(['sort', 'toggle-favorite'])

// Track which stock is currently being toggled
const togglingSymbol = ref(null)

/**
 * Handle toggle favorite with loading state
 */
function handleToggleFavorite(stock) {
  togglingSymbol.value = stock.symbol
  emit('toggle-favorite', stock)

  // Small delay to show the animation completed
  setTimeout(() => {
    togglingSymbol.value = null
  }, 400)
}

/**
 * Format price with currency
 */
function formatPrice(price, currency = 'USD') {
  if (price === null || price === undefined) return 'N/A'

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(price)
}
</script>
