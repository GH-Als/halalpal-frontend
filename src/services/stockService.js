/**
 * Stock service for fetching Shariah-compliant stocks and financial data
 * Uses Zoya API for compliance status and AlphaVantage for financial metrics
 */

const ZOYA_API_URL = import.meta.env.VITE_ZOYA_API_URL
const ZOYA_API_KEY = import.meta.env.VITE_ZOYA_API_KEY
const ALPHAVANTAGE_API_URL = import.meta.env.VITE_ALPHAVANTAGE_API_URL
const ALPHAVANTAGE_API_KEY = import.meta.env.VITE_ALPHAVANTAGE_API_KEY

/**
 * Fetch Shariah-compliant stocks from Zoya API
 * @param {Object} options - Query options
 * @param {string} options.nextToken - Pagination token for next page
 * @returns {Promise<Object>} Object with items array and nextToken
 */
export async function getCompliantStocks(options = {}) {
  const query = `
    query ListCompliantStocks($nextToken: String) {
      basicCompliance {
        reports(input: {
          filters: { status: COMPLIANT }
          nextToken: $nextToken
        }) {
          items {
            symbol
            reportDate
            name
            exchange
          }
          nextToken
        }
      }
    }
  `

  const variables = {
    nextToken: options.nextToken || null,
  }

  try {
    const response = await fetch(ZOYA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: ZOYA_API_KEY,
      },
      body: JSON.stringify({ query, variables }),
    })

    if (!response.ok) {
      throw new Error(`Zoya API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (data.errors) {
      console.error('GraphQL errors:', data.errors)
      throw new Error(data.errors[0]?.message || 'GraphQL query failed')
    }

    const reports = data.data?.basicCompliance?.reports
    return {
      items: reports?.items || [],
      nextToken: reports?.nextToken || null,
    }
  } catch (error) {
    console.error('Error fetching compliant stocks:', error)
    throw error
  }
}

/**
 * Fetch all compliant stocks (paginated automatically)
 * @param {number} maxPages - Maximum number of pages to fetch (default: 10)
 * @returns {Promise<Array>} Array of all compliant stocks
 */
export async function getAllCompliantStocks(maxPages = 10) {
  let allStocks = []
  let nextToken = null
  let pageCount = 0

  do {
    const result = await getCompliantStocks({ nextToken })
    allStocks = [...allStocks, ...result.items]
    nextToken = result.nextToken
    pageCount++
  } while (nextToken && pageCount < maxPages)

  return allStocks
}

/**
 * Fetch stock overview from AlphaVantage
 * @param {string} symbol - Stock symbol (e.g., 'AAPL')
 * @returns {Promise<Object>} Stock overview with financial metrics
 */
export async function getStockOverview(symbol) {
  try {
    const url = `${ALPHAVANTAGE_API_URL}?function=OVERVIEW&symbol=${symbol}&apikey=${ALPHAVANTAGE_API_KEY}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`AlphaVantage API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    // AlphaVantage returns an error message in the data for invalid symbols or rate limits
    if (data['Error Message']) {
      throw new Error(data['Error Message'])
    }

    if (data['Note']) {
      // Rate limit message
      throw new Error('AlphaVantage API rate limit reached. Please try again later.')
    }

    // Return null if no data (invalid symbol)
    if (Object.keys(data).length === 0) {
      return null
    }

    // Parse and return relevant financial data
    return {
      symbol: data.Symbol,
      name: data.Name,
      description: data.Description,
      exchange: data.Exchange,
      currency: data.Currency,
      marketCap: data.MarketCapitalization,
      peRatio: data.PERatio ? parseFloat(data.PERatio) : null,
      pegRatio: data.PEGRatio ? parseFloat(data.PEGRatio) : null,
      dividendYield: data.DividendYield ? parseFloat(data.DividendYield) * 100 : null, // Convert to percentage
      eps: data.EPS ? parseFloat(data.EPS) : null,
      bookValue: data.BookValue ? parseFloat(data.BookValue) : null,
      profitMargin: data.ProfitMargin ? parseFloat(data.ProfitMargin) * 100 : null,
      operatingMargin: data.OperatingMarginTTM ? parseFloat(data.OperatingMarginTTM) * 100 : null,
      returnOnAssets: data.ReturnOnAssetsTTM ? parseFloat(data.ReturnOnAssetsTTM) * 100 : null,
      returnOnEquity: data.ReturnOnEquityTTM ? parseFloat(data.ReturnOnEquityTTM) * 100 : null,
      revenuePerShare: data.RevenuePerShareTTM ? parseFloat(data.RevenuePerShareTTM) : null,
      quarterlyEarningsGrowth: data.QuarterlyEarningsGrowthYOY
        ? parseFloat(data.QuarterlyEarningsGrowthYOY) * 100
        : null,
      quarterlyRevenueGrowth: data.QuarterlyRevenueGrowthYOY
        ? parseFloat(data.QuarterlyRevenueGrowthYOY) * 100
        : null,
      analystTargetPrice: data.AnalystTargetPrice ? parseFloat(data.AnalystTargetPrice) : null,
      fiftyTwoWeekHigh: data['52WeekHigh'] ? parseFloat(data['52WeekHigh']) : null,
      fiftyTwoWeekLow: data['52WeekLow'] ? parseFloat(data['52WeekLow']) : null,
      fiftyDayMovingAverage: data['50DayMovingAverage']
        ? parseFloat(data['50DayMovingAverage'])
        : null,
      twoHundredDayMovingAverage: data['200DayMovingAverage']
        ? parseFloat(data['200DayMovingAverage'])
        : null,
    }
  } catch (error) {
    console.error(`Error fetching overview for ${symbol}:`, error)
    throw error
  }
}

/**
 * Fetch stock quote (current price) from AlphaVantage
 * @param {string} symbol - Stock symbol
 * @returns {Promise<Object>} Quote data with current price
 */
export async function getStockQuote(symbol) {
  try {
    const url = `${ALPHAVANTAGE_API_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${ALPHAVANTAGE_API_KEY}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`AlphaVantage API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    if (data['Error Message']) {
      throw new Error(data['Error Message'])
    }

    if (data['Note']) {
      throw new Error('AlphaVantage API rate limit reached. Please try again later.')
    }

    const quote = data['Global Quote']

    if (!quote || Object.keys(quote).length === 0) {
      return null
    }

    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent']?.replace('%', '')),
      volume: parseInt(quote['06. volume']),
      latestTradingDay: quote['07. latest trading day'],
      previousClose: parseFloat(quote['08. previous close']),
      open: parseFloat(quote['02. open']),
      high: parseFloat(quote['03. high']),
      low: parseFloat(quote['04. low']),
    }
  } catch (error) {
    console.error(`Error fetching quote for ${symbol}:`, error)
    throw error
  }
}

/**
 * Get enriched stock data combining Zoya and AlphaVantage
 * @param {string} symbol - Stock symbol
 * @param {Object} zoyaStock - Stock data from Zoya API
 * @returns {Promise<Object>} Combined stock data
 */
export async function getEnrichedStockData(symbol, zoyaStock = null) {
  try {
    // Fetch both overview and quote in parallel
    const [overview, quote] = await Promise.all([
      getStockOverview(symbol).catch(() => null),
      getStockQuote(symbol).catch(() => null),
    ])

    // Combine all data
    return {
      symbol,
      name: zoyaStock?.name || overview?.name || symbol,
      exchange: zoyaStock?.exchange || overview?.exchange || 'Unknown',
      shariahCompliant: true, // Since it came from Zoya
      reportDate: zoyaStock?.reportDate || null,
      // Current price and change
      price: quote?.price || null,
      change: quote?.change || null,
      changePercent: quote?.changePercent || null,
      // Financial metrics from overview
      marketCap: overview?.marketCap || null,
      peRatio: overview?.peRatio || null,
      dividendYield: overview?.dividendYield || null,
      eps: overview?.eps || null,
      // Additional data
      currency: overview?.currency || 'USD',
      description: overview?.description || null,
    }
  } catch (error) {
    console.error(`Error getting enriched data for ${symbol}:`, error)
    // Return basic data even if enrichment fails
    return {
      symbol,
      name: zoyaStock?.name || symbol,
      exchange: zoyaStock?.exchange || 'Unknown',
      shariahCompliant: true,
      reportDate: zoyaStock?.reportDate || null,
      price: null,
      marketCap: null,
      peRatio: null,
      dividendYield: null,
      currency: 'USD',
    }
  }
}

/**
 * Format market cap value to readable string
 * @param {string|number} marketCap - Market capitalization value
 * @returns {string} Formatted market cap (e.g., "2.5T", "150.3B")
 */
export function formatMarketCap(marketCap) {
  if (!marketCap) return 'N/A'

  const value = typeof marketCap === 'string' ? parseFloat(marketCap) : marketCap

  if (value >= 1e12) {
    return `${(value / 1e12).toFixed(2)}T`
  } else if (value >= 1e9) {
    return `${(value / 1e9).toFixed(2)}B`
  } else if (value >= 1e6) {
    return `${(value / 1e6).toFixed(2)}M`
  } else {
    return `${value.toFixed(2)}`
  }
}
