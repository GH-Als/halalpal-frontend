import api from './api'

/**
 * Get current nisab thresholds based on gold and silver prices
 * @returns {Promise} Nisab response with gold/silver prices and thresholds
 */
export async function getNisab() {
  const response = await api.get('/api/zakat/nisab')
  return response.data
}

/**
 * Calculate Zakat without saving to database
 * @param {Object} data - Calculation request data
 * @param {number} data.cash - Cash holdings in AED
 * @param {number} data.gold_grams - Gold holdings in grams
 * @param {number} data.silver_grams - Silver holdings in grams
 * @param {number} data.equities - Stock/equity value in AED
 * @param {number} data.inventory - Business inventory value in AED
 * @param {number} data.liabilities - Outstanding debts in AED
 * @param {string} data.nisab_type - "gold" or "silver"
 * @returns {Promise} Zakat breakdown
 */
export async function calculateZakat(data) {
  const response = await api.post('/api/zakat/calculate', data)
  return response.data
}

/**
 * Calculate and save Zakat assessment to database
 * @param {Object} data - Calculation request data
 * @param {number} data.cash - Cash holdings in AED
 * @param {number} data.gold_grams - Gold holdings in grams
 * @param {number} data.silver_grams - Silver holdings in grams
 * @param {number} data.equities - Stock/equity value in AED
 * @param {number} data.inventory - Business inventory value in AED
 * @param {number} data.liabilities - Outstanding debts in AED
 * @param {string} data.nisab_type - "gold" or "silver"
 * @returns {Promise} Saved assessment response
 */
export async function saveAssessment(data) {
  const response = await api.post('/api/zakat/save', data)
  return response.data
}

/**
 * Get user's Zakat assessment history
 * @returns {Promise} History response with all past assessments
 */
export async function getHistory() {
  const response = await api.get('/api/zakat/history')
  return response.data
}

/**
 * Get transaction summary for Zakat calculation assistance
 * Analyzes last 12 months of transactions to provide financial insights
 * @returns {Promise} Transaction summary with current balance, yearly income/expenses, trends
 */
export async function getTransactionSummary() {
  const response = await api.get('/api/zakat/transaction-summary')
  return response.data
}
