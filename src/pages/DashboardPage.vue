<template>
  <div>
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800">Dashboard</h1>
      <p class="text-gray-600 mt-1">Overview of your finances</p>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <!-- Loading Skeleton for Stats -->
      <template v-if="isLoading">
        <div
          v-for="i in 8"
          :key="i"
          class="bg-white rounded-xl shadow-sm p-5 border border-gray-100 animate-pulse"
        >
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div class="h-3 bg-gray-200 rounded w-24"></div>
          </div>
          <div class="h-8 bg-gray-200 rounded w-32 mb-2"></div>
          <div class="h-3 bg-gray-200 rounded w-16"></div>
        </div>
      </template>

      <!-- Actual Stats Cards -->
      <template v-else>
        <!-- Current Balance -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-teal-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Current Balance</span
            >
          </div>
          <div class="text-2xl font-bold text-teal-600">
            {{ formatCurrency(currentBalance) }}
          </div>
          <div class="text-xs text-gray-500 mt-1">AED</div>
        </div>

        <!-- Monthly Spending -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Monthly Spending</span
            >
          </div>
          <div class="text-2xl font-bold text-orange-600">
            {{ formatCurrency(monthlySpending) }}
          </div>
          <div class="text-xs text-gray-500 mt-1">{{ summaryMonth || 'AED' }}</div>
        </div>

        <!-- Monthly Income -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Monthly Income</span
            >
          </div>
          <div class="text-2xl font-bold text-blue-600">
            {{ formatCurrency(monthlyIncome) }}
          </div>
          <div class="text-xs text-gray-500 mt-1">{{ summaryMonth || 'AED' }}</div>
        </div>

        <!-- Net Savings -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Net Savings</span
            >
          </div>
          <div
            class="text-2xl font-bold"
            :class="netSavings >= 0 ? 'text-purple-600' : 'text-red-600'"
          >
            {{ formatCurrency(Math.abs(netSavings)) }}
          </div>
          <div class="text-xs text-gray-500 mt-1">
            {{ summaryMonth || (netSavings >= 0 ? 'Saved' : 'Deficit') }}
          </div>
        </div>

        <!-- Transaction Count -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-indigo-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Transactions</span
            >
          </div>
          <div class="text-2xl font-bold text-indigo-600">
            {{ transactionCount }}
          </div>
          <div class="text-xs text-gray-500 mt-1">{{ summaryMonth || 'This month' }}</div>
        </div>

        <!-- Top Category -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-pink-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-pink-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Top Category</span
            >
          </div>
          <div class="text-lg font-bold text-pink-600 truncate">
            {{ topCategory || 'N/A' }}
          </div>
          <div class="text-xs text-gray-500 mt-1">
            {{
              topCategory ? formatCurrency(topCategoryAmount) + ' AED' : summaryMonth || 'No data'
            }}
          </div>
        </div>

        <!-- Zakat Status -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Zakat Due</span
            >
          </div>
          <div class="text-xl font-bold text-green-600">
            <template v-if="zakatDue > 0">
              {{ formatCurrency(zakatDue) }}
            </template>
            <template v-else> Not Calculated </template>
          </div>
          <div class="text-xs text-gray-500 mt-1">AED</div>
        </div>

        <!-- Days Until Next Zakat -->
        <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div class="flex items-center gap-2 mb-3">
            <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg
                class="w-5 h-5 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >Next Zakat</span
            >
          </div>
          <div class="text-2xl font-bold text-yellow-600">
            {{ daysUntilNextZakat }}
          </div>
          <div class="text-xs text-gray-500 mt-1">
            {{ daysUntilNextZakat > 0 ? 'days' : 'Not set' }}
          </div>
        </div>
      </template>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- Income vs Expenses Chart -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Income vs Expenses (6 Months)</h3>
        <div v-if="isLoading || trendsLoading" class="h-64 animate-pulse">
          <div class="h-full bg-gray-100 rounded"></div>
        </div>
        <div v-else-if="monthlyTrendsData.labels.length > 0" class="h-64">
          <LineChart :labels="monthlyTrendsData.labels" :datasets="monthlyTrendsData.datasets" />
        </div>
        <div v-else class="flex items-center justify-center h-64 text-gray-400">
          No data available
        </div>
      </div>

      <!-- Category Breakdown Chart -->
      <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Spending by Category</h3>
        <div v-if="isLoading || summaryLoading" class="h-64 animate-pulse">
          <div class="h-full bg-gray-100 rounded"></div>
        </div>
        <div v-else-if="categoryData.labels.length > 0" class="h-64">
          <PieChart :labels="categoryData.labels" :data="categoryData.data" />
        </div>
        <div v-else class="flex items-center justify-center h-64 text-gray-400">
          No data available
        </div>
      </div>
    </div>

    <!-- Balance History Chart (Full Width) -->
    <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-8">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Balance Trend (12 Months)</h3>
      <div v-if="isLoading || trendsLoading" class="h-64 animate-pulse">
        <div class="h-full bg-gray-100 rounded"></div>
      </div>
      <div v-else-if="balanceHistoryData.labels.length > 0" class="h-64">
        <LineChart :labels="balanceHistoryData.labels" :datasets="balanceHistoryData.datasets" />
      </div>
      <div v-else class="flex items-center justify-center h-64 text-gray-400">
        No data available
      </div>
    </div>

    <!-- Recent Transactions and Additional Info -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <!-- Recent Transactions -->
      <div class="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-800">Recent Transactions</h3>
          <router-link
            to="/transactions"
            class="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            View All →
          </router-link>
        </div>
        <div v-if="isLoading" class="space-y-3">
          <div
            v-for="i in 5"
            :key="i"
            class="flex items-center justify-between py-3 border-b border-gray-100 animate-pulse"
          >
            <div class="flex-1">
              <div class="h-4 bg-gray-200 rounded w-32 mb-2"></div>
              <div class="h-3 bg-gray-200 rounded w-48"></div>
            </div>
            <div class="h-4 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
        <div v-else-if="recentTransactions.length > 0">
          <div
            v-for="txn in recentTransactions"
            :key="txn.id"
            class="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
          >
            <div class="flex-1">
              <div class="font-medium text-gray-900">{{ txn.merchant }}</div>
              <div class="text-sm text-gray-500">
                {{ formatDate(txn.date) }} • {{ txn.category }}
              </div>
            </div>
            <div
              :class="parseFloat(txn.amount) >= 0 ? 'text-green-600' : 'text-red-600'"
              class="font-semibold"
            >
              {{ parseFloat(txn.amount) >= 0 ? '+' : '' }}{{ formatCurrency(txn.amount) }}
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-400">No transactions found</div>
      </div>

      <!-- Side Column -->
      <div class="space-y-6">
        <!-- Asset Composition (Zakat) -->
        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">Asset Composition</h3>
          <div v-if="isLoading" class="h-48 animate-pulse">
            <div class="h-full bg-gray-100 rounded"></div>
          </div>
          <div v-else-if="assetCompositionData.labels.length > 0" class="h-48">
            <PieChart
              :labels="assetCompositionData.labels"
              :data="assetCompositionData.data"
              :background-color="['#10b981', '#f59e0b', '#6366f1', '#ec4899', '#14b8a6']"
            />
          </div>
          <div v-else class="flex items-center justify-center h-48 text-gray-400">
            No Zakat assessment
          </div>
        </div>

        <!-- Top Performing Stocks -->
        <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-800">Top Stocks</h3>
            <router-link
              to="/investing"
              class="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              View All →
            </router-link>
          </div>
          <div v-if="isLoading" class="space-y-2">
            <div
              v-for="i in 3"
              :key="i"
              class="flex items-center justify-between py-2 border-b border-gray-100 animate-pulse"
            >
              <div>
                <div class="h-4 bg-gray-200 rounded w-16 mb-1"></div>
                <div class="h-3 bg-gray-200 rounded w-24"></div>
              </div>
              <div class="h-4 bg-gray-200 rounded w-12"></div>
            </div>
          </div>
          <div v-else-if="topStocks.length > 0">
            <div
              v-for="stock in topStocks"
              :key="stock.symbol"
              class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
            >
              <div>
                <div class="font-medium text-gray-900">{{ stock.symbol }}</div>
                <div class="text-xs text-gray-500">{{ stock.name }}</div>
              </div>
              <div
                :class="stock.changePercent >= 0 ? 'text-green-600' : 'text-red-600'"
                class="text-sm font-semibold"
              >
                {{ stock.changePercent >= 0 ? '+' : '' }}{{ stock.changePercent?.toFixed(2) }}%
              </div>
            </div>
          </div>
          <div v-else class="text-center py-4 text-gray-400 text-sm">No stocks in watchlist</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useZakatStore } from 'src/stores/zakat.js'
import { useTransactionsStore } from 'src/stores/transactions.js'
import { useInvestingStore } from 'src/stores/investing.js'
import LineChart from '../components/charts/LineChart.vue'
import PieChart from '../components/charts/PieChart.vue'

const zakatStore = useZakatStore()
const transactionsStore = useTransactionsStore()
const investingStore = useInvestingStore()

const recentTransactions = ref([])
const topStocks = ref([])
const summaryMonth = ref('')
const isLoading = ref(true)

// Loading states
const trendsLoading = computed(() => transactionsStore.trendsLoading)
const summaryLoading = computed(() => transactionsStore.summaryLoading)

// Computed values for stats
const currentBalance = computed(() => zakatStore.currentBalance || 0)

const monthlySpending = computed(() => {
  const expenses = parseFloat(transactionsStore.summary?.total_expenses || 0)
  return Math.abs(expenses)
})

const monthlyIncome = computed(() => {
  return parseFloat(transactionsStore.summary?.total_income || 0)
})

const netSavings = computed(() => {
  return monthlyIncome.value - monthlySpending.value
})

const transactionCount = computed(() => {
  return transactionsStore.summary?.transaction_count || 0
})

const topCategory = computed(() => {
  const breakdown = transactionsStore.summary?.category_breakdown || []
  if (breakdown.length > 0) {
    return breakdown[0].category
  }
  return null
})

const topCategoryAmount = computed(() => {
  const breakdown = transactionsStore.summary?.category_breakdown || []
  if (breakdown.length > 0) {
    return parseFloat(breakdown[0].total || 0)
  }
  return 0
})

const zakatDue = computed(() => {
  if (zakatStore.history && zakatStore.history.length > 0) {
    const latestAssessment = zakatStore.history[0]
    return parseFloat(latestAssessment.breakdown?.zakat_due || 0)
  }
  return 0
})

const daysUntilNextZakat = computed(() => {
  if (zakatStore.history && zakatStore.history.length > 0) {
    const latestAssessment = zakatStore.history[0]
    const assessmentDate = new Date(latestAssessment.assessment_date)
    const nextZakatDate = new Date(assessmentDate)
    nextZakatDate.setFullYear(nextZakatDate.getFullYear() + 1)

    const today = new Date()
    const diffTime = nextZakatDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return diffDays > 0 ? diffDays : 0
  }
  return 0
})

// Chart data
const monthlyTrendsData = computed(() => {
  const allTrends = transactionsStore.monthlyTrends?.trends || []
  // Use last 6 months for Income vs Expenses chart
  const trends = allTrends.slice(-6)

  return {
    labels: trends.map((t) => t.month_name),
    datasets: [
      {
        label: 'Income',
        data: trends.map((t) => parseFloat(t.income)),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Expenses',
        data: trends.map((t) => parseFloat(t.expenses)),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  }
})

const categoryData = computed(() => {
  const breakdown = transactionsStore.summary?.category_breakdown || []

  return {
    labels: breakdown.map((c) => c.category),
    data: breakdown.map((c) => parseFloat(c.total)),
  }
})

const balanceHistoryData = computed(() => {
  // Use all 12 months for Balance History chart
  const trends = transactionsStore.monthlyTrends?.trends || []

  // Calculate cumulative balance
  let cumulativeBalance = 0
  const balances = trends.map((t) => {
    cumulativeBalance += parseFloat(t.income) - parseFloat(t.expenses)
    return cumulativeBalance
  })

  return {
    labels: trends.map((t) => t.month_name),
    datasets: [
      {
        label: 'Net Balance',
        data: balances,
        borderColor: '#14b8a6',
        backgroundColor: 'rgba(20, 184, 166, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  }
})

const assetCompositionData = computed(() => {
  if (zakatStore.history && zakatStore.history.length > 0) {
    const latestAssessment = zakatStore.history[0]
    const breakdown = latestAssessment.breakdown

    const labels = []
    const data = []

    if (breakdown.cash && parseFloat(breakdown.cash) > 0) {
      labels.push('Cash')
      data.push(parseFloat(breakdown.cash))
    }
    if (breakdown.gold_value_aed && parseFloat(breakdown.gold_value_aed) > 0) {
      labels.push('Gold')
      data.push(parseFloat(breakdown.gold_value_aed))
    }
    if (breakdown.silver_value_aed && parseFloat(breakdown.silver_value_aed) > 0) {
      labels.push('Silver')
      data.push(parseFloat(breakdown.silver_value_aed))
    }
    if (breakdown.equities && parseFloat(breakdown.equities) > 0) {
      labels.push('Equities')
      data.push(parseFloat(breakdown.equities))
    }
    if (breakdown.inventory && parseFloat(breakdown.inventory) > 0) {
      labels.push('Inventory')
      data.push(parseFloat(breakdown.inventory))
    }

    return { labels, data }
  }

  return { labels: [], data: [] }
})

// Fetch data on component mount
onMounted(async () => {
  try {
    // Fetch 12-month trends at once (used for both 6-month chart and 12-month chart)
    await transactionsStore.fetchMonthlyTrends(12)

    // Find the most recent month with transactions (look at last 6 months)
    const allTrends = transactionsStore.monthlyTrends?.trends || []
    const recentSixMonths = allTrends.slice(-6)
    let startDate, endDate

    if (recentSixMonths.length > 0) {
      // Find the most recent month with transactions (non-zero)
      const recentMonthWithData = recentSixMonths
        .slice()
        .reverse()
        .find((t) => t.transaction_count > 0)

      if (recentMonthWithData) {
        // Use the most recent month with data
        summaryMonth.value = recentMonthWithData.month_name
        const [year, month] = recentMonthWithData.month.split('-')
        const firstDay = new Date(parseInt(year), parseInt(month) - 1, 1)
        const lastDay = new Date(parseInt(year), parseInt(month), 0)
        startDate = firstDay.toISOString().split('T')[0]
        endDate = lastDay.toISOString().split('T')[0]
      } else {
        // Fallback to current month if no data found
        const now = new Date()
        summaryMonth.value = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        startDate = firstDay.toISOString().split('T')[0]
        endDate = lastDay.toISOString().split('T')[0]
      }
    } else {
      // Fallback to current month if no trends
      const now = new Date()
      summaryMonth.value = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      startDate = firstDay.toISOString().split('T')[0]
      endDate = lastDay.toISOString().split('T')[0]
    }

    // Fetch all remaining data in parallel
    await Promise.all([
      zakatStore.fetchTransactionSummary(),
      zakatStore.fetchHistory(),
      transactionsStore.fetchSummary({ start_date: startDate, end_date: endDate }),
      fetchRecentTransactions(),
      fetchTopStocks(),
    ])
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
  } finally {
    isLoading.value = false
  }
})

async function fetchRecentTransactions() {
  try {
    await transactionsStore.fetchTransactions({
      page: 1,
      page_size: 10,
    })
    recentTransactions.value = transactionsStore.transactions.slice(0, 10)
  } catch (error) {
    console.error('Error fetching recent transactions:', error)
  }
}

async function fetchTopStocks() {
  try {
    await investingStore.fetchWatchlist()
    const watchlist = investingStore.watchlist || []

    // Sort by change percent and get top 3
    topStocks.value = [...watchlist]
      .sort((a, b) => (b.changePercent || 0) - (a.changePercent || 0))
      .slice(0, 3)
  } catch (error) {
    console.error('Error fetching top stocks:', error)
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-AE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}
</script>
