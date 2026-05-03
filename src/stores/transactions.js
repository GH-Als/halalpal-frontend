import { defineStore } from 'pinia'
import {
  getTransactions,
  updateTransaction,
  deleteTransaction as deleteTransactionApi,
  getTransactionSummary,
  getMonthlyTrends
} from '../services/transactionService'

export const useTransactionsStore = defineStore('transactions', {
  state: () => ({
    transactions: [],
    loading: false,
    error: null,
    filters: {
      category: null,
      start_date: null,
      end_date: null,
      min_amount: null,
      max_amount: null,
      search: null,
      page: 1,
      page_size: 20
    },
    pagination: {
      total: 0,
      page: 1,
      page_size: 20,
      total_pages: 0
    },
    summary: {
      total_income: '0',
      total_expenses: '0',
      net_amount: '0',
      transaction_count: 0,
      category_breakdown: [],
      start_date: null,
      end_date: null
    },
    summaryLoading: false,
    monthlyTrends: {
      trends: [],
      months: 0
    },
    trendsLoading: false
  }),

  getters: {
    hasTransactions: (state) => state.transactions.length > 0,
    totalPages: (state) => state.pagination.total_pages,
    currentPage: (state) => state.pagination.page,
    isFirstPage: (state) => state.pagination.page === 1,
    isLastPage: (state) => state.pagination.page >= state.pagination.total_pages
  },

  actions: {
    /**
     * Fetch transactions with current filters
     */
    async fetchTransactions(customFilters = null) {
      this.loading = true
      this.error = null

      try {
        const filtersToUse = customFilters || this.filters
        console.log('[TRANSACTIONS STORE] Fetching with filters:', filtersToUse)

        const response = await getTransactions(filtersToUse)
        console.log('[TRANSACTIONS STORE] Response received:', response)

        this.transactions = response.transactions
        this.pagination = {
          total: response.total,
          page: response.page,
          page_size: response.page_size,
          total_pages: response.total_pages
        }

        console.log('[TRANSACTIONS STORE] Transactions loaded:', this.transactions.length)
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to fetch transactions'
        console.error('[TRANSACTIONS STORE] Error fetching transactions:', error)
        console.error('[TRANSACTIONS STORE] Error response:', error.response)
      } finally {
        this.loading = false
      }
    },

    /**
     * Update filters and fetch transactions
     */
    async applyFilters(newFilters) {
      this.filters = {
        ...this.filters,
        ...newFilters,
        page: 1 // Reset to first page when applying filters
      }
      await this.fetchTransactions()
    },

    /**
     * Clear all filters and fetch transactions
     */
    async clearFilters() {
      this.filters = {
        category: null,
        start_date: null,
        end_date: null,
        min_amount: null,
        max_amount: null,
        search: null,
        page: 1,
        page_size: 20
      }
      await this.fetchTransactions()
    },

    /**
     * Go to next page
     */
    async nextPage() {
      if (!this.isLastPage) {
        this.filters.page += 1
        await this.fetchTransactions()
      }
    },

    /**
     * Go to previous page
     */
    async previousPage() {
      if (!this.isFirstPage) {
        this.filters.page -= 1
        await this.fetchTransactions()
      }
    },

    /**
     * Go to specific page
     */
    async goToPage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.filters.page = page
        await this.fetchTransactions()
      }
    },

    /**
     * Update transaction category
     */
    async updateTransactionCategory(id, category) {
      try {
        const updatedTransaction = await updateTransaction(id, { category })

        // Update transaction in local state
        const index = this.transactions.findIndex(t => t.id === id)
        if (index !== -1) {
          this.transactions[index] = updatedTransaction
        }

        return updatedTransaction
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to update transaction'
        console.error('Error updating transaction:', error)
        throw error
      }
    },

    /**
     * Update transaction description
     */
    async updateTransactionDescription(id, description) {
      try {
        const updatedTransaction = await updateTransaction(id, { description })

        // Update transaction in local state
        const index = this.transactions.findIndex(t => t.id === id)
        if (index !== -1) {
          this.transactions[index] = updatedTransaction
        }

        return updatedTransaction
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to update transaction'
        console.error('Error updating transaction:', error)
        throw error
      }
    },

    /**
     * Delete a transaction
     */
    async deleteTransaction(id) {
      try {
        await deleteTransactionApi(id)

        // Remove from local state
        this.transactions = this.transactions.filter(t => t.id !== id)

        // Update pagination
        this.pagination.total -= 1

        // If current page is now empty and not first page, go to previous page
        if (this.transactions.length === 0 && !this.isFirstPage) {
          await this.previousPage()
        } else if (this.transactions.length === 0) {
          // If first page is empty, just refetch
          await this.fetchTransactions()
        }
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to delete transaction'
        console.error('Error deleting transaction:', error)
        throw error
      }
    },

    /**
     * Fetch transaction summary
     */
    async fetchSummary(dateRange = null) {
      this.summaryLoading = true

      try {
        const startDate = dateRange?.start_date || this.filters.start_date
        const endDate = dateRange?.end_date || this.filters.end_date

        const summary = await getTransactionSummary(startDate, endDate)
        this.summary = summary
      } catch (error) {
        console.error('Error fetching summary:', error)
        // Don't set error here, just log it
      } finally {
        this.summaryLoading = false
      }
    },

    /**
     * Fetch monthly trends for charts
     */
    async fetchMonthlyTrends(months = 6) {
      this.trendsLoading = true

      try {
        const trends = await getMonthlyTrends(months)
        this.monthlyTrends = trends
      } catch (error) {
        console.error('Error fetching monthly trends:', error)
      } finally {
        this.trendsLoading = false
      }
    }
  }
})
