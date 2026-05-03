import { defineStore } from 'pinia'
import {
  getNisab,
  calculateZakat,
  saveAssessment,
  getHistory,
  getTransactionSummary
} from '../services/zakatService'

export const useZakatStore = defineStore('zakat', {
  state: () => ({
    nisab: null,
    nisabLoading: false,
    calculationResult: null,
    calculationLoading: false,
    saveLoading: false,
    history: [],
    historyLoading: false,
    transactionSummary: null,
    transactionSummaryLoading: false,
    error: null
  }),

  getters: {
    hasCalculation: (state) => state.calculationResult !== null,
    hasHistory: (state) => state.history.length > 0,
    goldPrice: (state) => state.nisab ? parseFloat(state.nisab.gold_price_per_gram) : 0,
    silverPrice: (state) => state.nisab ? parseFloat(state.nisab.silver_price_per_gram) : 0,
    goldNisab: (state) => state.nisab ? parseFloat(state.nisab.gold_nisab_aed) : 0,
    silverNisab: (state) => state.nisab ? parseFloat(state.nisab.silver_nisab_aed) : 0,
    hasTransactionSummary: (state) => state.transactionSummary !== null,
    currentBalance: (state) => state.transactionSummary ? parseFloat(state.transactionSummary.current_balance) : 0,
    likelyAboveNisab: (state) => {
      if (!state.transactionSummary || !state.nisab) return false
      const balance = parseFloat(state.transactionSummary.current_balance)
      const silverNisab = parseFloat(state.nisab.silver_nisab_aed)
      return balance >= silverNisab
    }
  },

  actions: {
    /**
     * Fetch current nisab thresholds
     */
    async fetchNisab() {
      this.nisabLoading = true
      this.error = null

      try {
        this.nisab = await getNisab()
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to fetch nisab thresholds'
        console.error('Error fetching nisab:', error)
      } finally {
        this.nisabLoading = false
      }
    },

    /**
     * Calculate Zakat without saving
     */
    async calculate(data) {
      this.calculationLoading = true
      this.error = null

      try {
        this.calculationResult = await calculateZakat(data)
        return this.calculationResult
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to calculate Zakat'
        console.error('Error calculating Zakat:', error)
        throw error
      } finally {
        this.calculationLoading = false
      }
    },

    /**
     * Calculate and save Zakat assessment
     */
    async saveAssessment(data) {
      this.saveLoading = true
      this.error = null

      try {
        const assessment = await saveAssessment(data)

        // Update calculation result with saved data
        this.calculationResult = assessment.breakdown

        // Add to history
        this.history.unshift(assessment)

        return assessment
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to save Zakat assessment'
        console.error('Error saving assessment:', error)
        throw error
      } finally {
        this.saveLoading = false
      }
    },

    /**
     * Fetch assessment history
     */
    async fetchHistory() {
      this.historyLoading = true
      this.error = null

      try {
        const response = await getHistory()
        this.history = response.assessments
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to fetch assessment history'
        console.error('Error fetching history:', error)
      } finally {
        this.historyLoading = false
      }
    },

    /**
     * Clear calculation result
     */
    clearCalculation() {
      this.calculationResult = null
      this.error = null
    },

    /**
     * Clear error
     */
    clearError() {
      this.error = null
    },

    /**
     * Fetch transaction summary for Zakat calculation assistance
     */
    async fetchTransactionSummary() {
      this.transactionSummaryLoading = true
      this.error = null

      try {
        this.transactionSummary = await getTransactionSummary()
      } catch (error) {
        // Don't set error for transaction summary - it's optional
        console.error('Error fetching transaction summary:', error)
        this.transactionSummary = null
      } finally {
        this.transactionSummaryLoading = false
      }
    }
  }
})
