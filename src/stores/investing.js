import { defineStore } from 'pinia'
import {
  getAllCompliantStocks,
  getEnrichedStockData,
  formatMarketCap,
} from '../services/stockService'
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../services/watchlistService'

export const useInvestingStore = defineStore('investing', {
  state: () => ({
    // All stocks from Zoya
    allStocks: [],
    // Enriched stocks with financial data
    stocks: [],
    loading: false,
    error: null,

    // Watchlist
    watchlist: [],
    watchlistLoading: false,
    watchlistError: null,

    // Filters and search
    filters: {
      search: '',
      page: 1,
      page_size: 50,
    },

    // Pagination
    pagination: {
      total: 0,
      page: 1,
      page_size: 50,
      total_pages: 0,
    },

    // Sort
    sortBy: 'symbol',
    sortOrder: 'asc', // 'asc' or 'desc'

    // Enrichment progress
    enrichmentProgress: {
      current: 0,
      total: 0,
      isEnriching: false,
    },
  }),

  getters: {
    hasStocks: (state) => state.stocks.length > 0,
    currentPage: (state) => state.pagination.page,

    // Filtered and sorted stocks
    filteredStocks: (state) => {
      let result = [...state.stocks]

      // Apply search filter
      if (state.filters.search) {
        const searchLower = state.filters.search.toLowerCase()
        result = result.filter(
          (stock) =>
            stock.symbol.toLowerCase().includes(searchLower) ||
            stock.name.toLowerCase().includes(searchLower),
        )
      }

      // Apply sorting
      result.sort((a, b) => {
        let aVal = a[state.sortBy]
        let bVal = b[state.sortBy]

        // Handle null values
        if (aVal === null || aVal === undefined) return 1
        if (bVal === null || bVal === undefined) return -1

        // Convert to numbers for numeric fields
        if (typeof aVal === 'string' && !isNaN(aVal)) aVal = parseFloat(aVal)
        if (typeof bVal === 'string' && !isNaN(bVal)) bVal = parseFloat(bVal)

        // String comparison
        if (typeof aVal === 'string') {
          return state.sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
        }

        // Numeric comparison
        return state.sortOrder === 'asc' ? aVal - bVal : bVal - aVal
      })

      return result
    },

    // Paginated stocks
    paginatedStocks() {
      const filtered = this.filteredStocks || []
      const start = (this.pagination.page - 1) * this.pagination.page_size
      const end = start + this.pagination.page_size

      return filtered.slice(start, end)
    },

    // Computed total from filtered stocks
    computedTotal() {
      return this.filteredStocks?.length || 0
    },

    // Computed total pages
    computedTotalPages() {
      return Math.ceil(this.computedTotal / this.pagination.page_size) || 0
    },

    // Computed pagination flags
    totalPages() {
      return this.computedTotalPages
    },

    isFirstPage() {
      return this.pagination.page === 1
    },

    isLastPage() {
      return this.pagination.page >= this.computedTotalPages
    },

    // Check if a stock is in watchlist
    isInWatchlist: (state) => (symbol) => {
      return state.watchlist.some((item) => item.symbol === symbol)
    },

    // Get watchlist symbols as Set for quick lookup
    watchlistSymbols: (state) => {
      return new Set(state.watchlist.map((item) => item.symbol))
    },
  },

  actions: {
    /**
     * Fetch all Shariah-compliant stocks from Zoya
     */
    async fetchCompliantStocks() {
      this.loading = true
      this.error = null

      try {
        console.log('Fetching compliant stocks from Zoya API...')
        this.allStocks = await getAllCompliantStocks(10)
        console.log(`Fetched ${this.allStocks.length} compliant stocks`)

        // Set stocks without enrichment initially
        this.stocks = this.allStocks.map((stock) => ({
          symbol: stock.symbol,
          name: stock.name,
          exchange: stock.exchange,
          shariahCompliant: true,
          reportDate: stock.reportDate,
          price: null,
          marketCap: null,
          peRatio: null,
          dividendYield: null,
          currency: 'USD',
        }))
      } catch (error) {
        this.error = error.message || 'Failed to fetch compliant stocks'
        console.error('Error fetching compliant stocks:', error)
      } finally {
        this.loading = false
      }
    },

    /**
     * Enrich stocks with financial data from AlphaVantage
     * Only enriches the current page to avoid rate limits
     */
    async enrichCurrentPage() {
      if (this.enrichmentProgress.isEnriching) return

      this.enrichmentProgress.isEnriching = true
      this.enrichmentProgress.current = 0

      const stocksToEnrich = this.paginatedStocks.filter((s) => s.price === null)
      this.enrichmentProgress.total = stocksToEnrich.length

      if (stocksToEnrich.length === 0) {
        this.enrichmentProgress.isEnriching = false
        return
      }

      console.log(`Enriching ${stocksToEnrich.length} stocks...`)

      // Enrich stocks sequentially to avoid rate limits
      // AlphaVantage basic plan: 75 calls per minute
      for (const stock of stocksToEnrich) {
        try {
          const zoyaStock = this.allStocks.find((s) => s.symbol === stock.symbol)
          const enrichedData = await getEnrichedStockData(stock.symbol, zoyaStock)

          // Update stock in array
          const index = this.stocks.findIndex((s) => s.symbol === stock.symbol)
          if (index !== -1) {
            this.stocks[index] = enrichedData
          }

          this.enrichmentProgress.current++

          // Rate limiting: wait 850ms between calls (70 per minute with buffer)
          if (this.enrichmentProgress.current < stocksToEnrich.length) {
            await new Promise((resolve) => setTimeout(resolve, 850))
          }
        } catch (error) {
          console.error(`Failed to enrich ${stock.symbol}:`, error)
          this.enrichmentProgress.current++
        }
      }

      this.enrichmentProgress.isEnriching = false
      console.log('Enrichment complete')
    },

    /**
     * Apply search filter
     */
    applySearch(searchTerm) {
      this.filters.search = searchTerm
      this.pagination.page = 1 // Reset to first page
    },

    /**
     * Clear search filter
     */
    clearSearch() {
      this.filters.search = ''
      this.pagination.page = 1
    },

    /**
     * Sort stocks by field
     */
    sortStocks(field) {
      if (this.sortBy === field) {
        // Toggle sort order if same field
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc'
      } else {
        // New field, default to ascending
        this.sortBy = field
        this.sortOrder = 'asc'
      }
    },

    /**
     * Go to next page
     */
    nextPage() {
      if (!this.isLastPage) {
        this.pagination.page += 1
      }
    },

    /**
     * Go to previous page
     */
    previousPage() {
      if (!this.isFirstPage) {
        this.pagination.page -= 1
      }
    },

    /**
     * Go to specific page
     */
    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.pagination.page = page
      }
    },

    /**
     * Fetch user's watchlist
     */
    async fetchWatchlist() {
      this.watchlistLoading = true
      this.watchlistError = null

      try {
        const response = await getWatchlist()
        this.watchlist = response.items || []
      } catch (error) {
        this.watchlistError = error.response?.data?.detail || 'Failed to fetch watchlist'
        console.error('Error fetching watchlist:', error)
      } finally {
        this.watchlistLoading = false
      }
    },

    /**
     * Add stock to watchlist
     */
    async addToWatchlist(stock) {
      try {
        const item = await addToWatchlist({
          symbol: stock.symbol,
          name: stock.name,
          exchange: stock.exchange,
        })

        this.watchlist.push(item)
        return item
      } catch (error) {
        this.watchlistError = error.response?.data?.detail || 'Failed to add to watchlist'
        console.error('Error adding to watchlist:', error)
        throw error
      }
    },

    /**
     * Remove stock from watchlist
     */
    async removeFromWatchlist(symbol) {
      try {
        await removeFromWatchlist(symbol)
        this.watchlist = this.watchlist.filter((item) => item.symbol !== symbol)
      } catch (error) {
        this.watchlistError = error.response?.data?.detail || 'Failed to remove from watchlist'
        console.error('Error removing from watchlist:', error)
        throw error
      }
    },

    /**
     * Toggle watchlist status for a stock
     * Uses optimistic UI update for instant feedback
     */
    async toggleWatchlist(stock) {
      const wasInWatchlist = this.isInWatchlist(stock.symbol)

      if (wasInWatchlist) {
        // Optimistically remove from UI
        const removedItem = this.watchlist.find((item) => item.symbol === stock.symbol)
        this.watchlist = this.watchlist.filter((item) => item.symbol !== stock.symbol)

        // Try to remove from backend
        try {
          await removeFromWatchlist(stock.symbol)
        } catch (error) {
          // Rollback on error - add it back
          if (removedItem) {
            this.watchlist.push(removedItem)
          }
          this.watchlistError = error.response?.data?.detail || 'Failed to remove from watchlist'
          console.error('Error removing from watchlist:', error)
          throw error
        }
      } else {
        // Optimistically add to UI
        const tempItem = {
          symbol: stock.symbol,
          name: stock.name,
          exchange: stock.exchange,
          added_at: new Date().toISOString(),
        }
        this.watchlist.push(tempItem)

        // Try to add to backend
        try {
          const item = await addToWatchlist({
            symbol: stock.symbol,
            name: stock.name,
            exchange: stock.exchange,
          })

          // Replace temp item with real item from backend
          const tempIndex = this.watchlist.findIndex((i) => i.symbol === stock.symbol && !i.id)
          if (tempIndex !== -1) {
            this.watchlist[tempIndex] = item
          }
        } catch (error) {
          // Rollback on error - remove the temp item
          this.watchlist = this.watchlist.filter((item) => item.symbol !== stock.symbol)
          this.watchlistError = error.response?.data?.detail || 'Failed to add to watchlist'
          console.error('Error adding to watchlist:', error)
          throw error
        }
      }
    },
  },
})
