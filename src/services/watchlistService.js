import api from './api'

/**
 * Get user's watchlist
 * @returns {Promise<Object>} Watchlist response with items array and total count
 */
export async function getWatchlist() {
  const response = await api.get('/api/watchlist')
  return response.data
}

/**
 * Add a stock to watchlist
 * @param {Object} stock - Stock data
 * @param {string} stock.symbol - Stock symbol
 * @param {string} stock.name - Company name
 * @param {string} stock.exchange - Stock exchange
 * @returns {Promise<Object>} Created watchlist item
 */
export async function addToWatchlist(stock) {
  const response = await api.post('/api/watchlist', {
    symbol: stock.symbol,
    name: stock.name,
    exchange: stock.exchange,
  })
  return response.data
}

/**
 * Remove a stock from watchlist
 * @param {string} symbol - Stock symbol to remove
 * @returns {Promise<Object>} Success response
 */
export async function removeFromWatchlist(symbol) {
  const response = await api.delete(`/api/watchlist/${symbol}`)
  return response.data
}

/**
 * Check if a stock is in watchlist
 * @param {string} symbol - Stock symbol to check
 * @returns {Promise<Object>} Object with is_in_watchlist boolean
 */
export async function checkInWatchlist(symbol) {
  const response = await api.get(`/api/watchlist/check/${symbol}`)
  return response.data
}
