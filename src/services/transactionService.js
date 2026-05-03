import api from './api'

/**
 * Get paginated list of transactions with optional filters
 * @param {Object} filters - Filter parameters
 * @param {string} filters.category - Filter by category
 * @param {string} filters.start_date - Filter from date (YYYY-MM-DD)
 * @param {string} filters.end_date - Filter to date (YYYY-MM-DD)
 * @param {number} filters.min_amount - Minimum amount
 * @param {number} filters.max_amount - Maximum amount
 * @param {string} filters.search - Search merchant or description
 * @param {number} filters.page - Page number (default: 1)
 * @param {number} filters.page_size - Items per page (default: 20)
 * @returns {Promise} Transaction list response
 */
export async function getTransactions(filters = {}) {
  const params = new URLSearchParams()

  if (filters.category) params.append('category', filters.category)
  if (filters.start_date) params.append('start_date', filters.start_date)
  if (filters.end_date) params.append('end_date', filters.end_date)
  if (filters.min_amount !== undefined && filters.min_amount !== null) {
    params.append('min_amount', filters.min_amount)
  }
  if (filters.max_amount !== undefined && filters.max_amount !== null) {
    params.append('max_amount', filters.max_amount)
  }
  if (filters.search) params.append('search', filters.search)

  params.append('page', filters.page || 1)
  params.append('page_size', filters.page_size || 20)

  const url = `/api/transactions?${params.toString()}`
  console.log('[TRANSACTION SERVICE] Fetching from:', url)

  const response = await api.get(url)
  console.log('[TRANSACTION SERVICE] Response:', response.data)

  return response.data
}

/**
 * Get a single transaction by ID
 * @param {string} id - Transaction ID
 * @returns {Promise} Transaction object
 */
export async function getTransactionById(id) {
  const response = await api.get(`/api/transactions/${id}`)
  return response.data
}

/**
 * Update transaction category or description
 * @param {string} id - Transaction ID
 * @param {Object} data - Update data
 * @param {string} data.category - Updated category
 * @param {string} data.description - Updated description
 * @returns {Promise} Updated transaction
 */
export async function updateTransaction(id, data) {
  const response = await api.patch(`/api/transactions/${id}`, data)
  return response.data
}

/**
 * Delete a transaction
 * @param {string} id - Transaction ID
 * @returns {Promise} Success message
 */
export async function deleteTransaction(id) {
  const response = await api.delete(`/api/transactions/${id}`)
  return response.data
}

/**
 * Get transaction summary with income, expenses, and category breakdown
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @returns {Promise} Transaction summary
 */
export async function getTransactionSummary(startDate = null, endDate = null) {
  const params = new URLSearchParams()

  if (startDate) params.append('start_date', startDate)
  if (endDate) params.append('end_date', endDate)

  const queryString = params.toString()
  const url = queryString ? `/api/transactions/summary?${queryString}` : '/api/transactions/summary'

  const response = await api.get(url)
  return response.data
}

/**
 * Get monthly trends for income and expenses
 * @param {number} months - Number of months to include (default: 6, max: 24)
 * @returns {Promise} Monthly trend data
 */
export async function getMonthlyTrends(months = 6) {
  const response = await api.get(`/api/transactions/monthly-trends?months=${months}`)
  return response.data
}
