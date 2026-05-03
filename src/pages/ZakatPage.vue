<template>
  <div>
    <!-- Page Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-800">Zakat Calculator</h1>
      <p class="text-gray-600 mt-1">
        Calculate your Zakat obligations according to Shariah guidelines
      </p>
    </div>

    <!-- Error Message -->
    <div
      v-if="zakatStore.error"
      class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{{ zakatStore.error }}</span>
        </div>
        <button @click="zakatStore.clearError()" class="text-red-700 hover:text-red-900">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>

    <!-- Smart Banner: Transaction-Based Insights -->
    <div
      v-if="zakatStore.hasTransactionSummary && zakatStore.nisab"
      class="bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl shadow-sm p-6 mb-6 text-white"
    >
      <div class="flex items-start gap-4">
        <div class="bg-white bg-opacity-20 rounded-full p-3 flex-shrink-0">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <div class="flex-1">
          <h3 class="text-xl font-semibold mb-3">Based on Your Transactions</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p class="text-teal-100 text-sm">Current Balance</p>
              <p class="text-2xl font-bold">{{ formatCurrency(zakatStore.currentBalance) }}</p>
            </div>
            <div>
              <p class="text-teal-100 text-sm">Yearly Income (12 months)</p>
              <p class="text-2xl font-bold">
                {{ formatCurrency(parseFloat(zakatStore.transactionSummary.yearly_income)) }}
              </p>
            </div>
            <div>
              <p class="text-teal-100 text-sm">Estimated Savings</p>
              <p class="text-2xl font-bold">
                {{ formatCurrency(parseFloat(zakatStore.transactionSummary.estimated_savings)) }}
              </p>
            </div>
            <div
              v-if="zakatStore.transactionSummary.has_stable_income"
              class="flex items-center gap-2"
            >
              <svg
                class="w-6 h-6 text-green-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <p class="text-sm font-medium">Stable Income</p>
                <p class="text-xs text-teal-100">
                  {{ zakatStore.transactionSummary.months_with_income }} of 12 months
                </p>
              </div>
            </div>
          </div>
          <div
            v-if="zakatStore.likelyAboveNisab"
            class="mt-4 bg-white bg-opacity-20 rounded-xl p-3 flex items-center gap-2"
          >
            <svg
              class="w-5 h-5 text-green-300 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span class="text-sm"
              >Your balance suggests you likely have wealth above nisab. Cash field auto-filled
              below.</span
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Main Layout: Left (Form) + Right (Results) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- LEFT SECTION: Input Form -->
      <div class="space-y-6">
        <!-- Nisab Selector Card -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-semibold text-gray-800 mb-4">Nisab Basis</h2>

          <div v-if="zakatStore.nisabLoading" class="text-center py-8">
            <div
              class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"
            ></div>
          </div>

          <div v-else-if="zakatStore.nisab" class="space-y-4">
            <!-- Radio buttons for Gold/Silver -->
            <div class="flex gap-4">
              <label class="flex items-center gap-2 cursor-pointer flex-1">
                <input
                  type="radio"
                  v-model="formData.nisab_type"
                  value="gold"
                  class="w-4 h-4 text-green-600 focus:ring-green-500"
                />
                <span class="text-gray-700 font-medium">Gold Basis</span>
              </label>
              <label class="flex items-center gap-2 cursor-pointer flex-1">
                <input
                  type="radio"
                  v-model="formData.nisab_type"
                  value="silver"
                  class="w-4 h-4 text-green-600 focus:ring-green-500"
                />
                <span class="text-gray-700 font-medium">Silver Basis</span>
              </label>
            </div>

            <!-- Nisab Information -->
            <div
              v-if="formData.nisab_type === 'gold'"
              class="bg-amber-50 border border-amber-200 rounded-xl p-4"
            >
              <div class="flex items-center justify-between mb-2">
                <span class="text-amber-900 font-medium">Gold Price:</span>
                <span class="text-amber-900 font-semibold"
                  >{{ formatCurrency(zakatStore.goldPrice) }}/gram</span
                >
              </div>
              <div class="flex items-center justify-between">
                <span class="text-amber-900 font-medium">Nisab (85g):</span>
                <span class="text-amber-900 font-bold text-lg">{{
                  formatCurrency(zakatStore.goldNisab)
                }}</span>
              </div>
            </div>

            <div v-else class="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-gray-700 font-medium">Silver Price:</span>
                <span class="text-gray-700 font-semibold"
                  >{{ formatCurrency(zakatStore.silverPrice) }}/gram</span
                >
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-700 font-medium">Nisab (595g):</span>
                <span class="text-gray-700 font-bold text-lg">{{
                  formatCurrency(zakatStore.silverNisab)
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Assets Card -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg
              class="w-6 h-6 text-green-600"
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
            Assets
          </h2>

          <div class="space-y-4">
            <!-- Cash -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                Cash & Bank Deposits
                <span
                  v-if="zakatStore.hasTransactionSummary && formData.cash > 0"
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teal-100 text-teal-800"
                >
                  Auto-filled
                </span>
              </label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">AED</span>
                <input
                  type="number"
                  v-model.number="formData.cash"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  :class="[
                    'w-full pl-14 pr-4 py-3 border rounded-xl focus:ring-2 focus:border-green-500',
                    zakatStore.hasTransactionSummary && formData.cash > 0
                      ? 'border-teal-300 bg-teal-50 focus:ring-teal-500'
                      : 'border-gray-300 focus:ring-green-500',
                  ]"
                />
              </div>
              <p
                class="text-xs mt-1"
                :class="
                  zakatStore.hasTransactionSummary && formData.cash > 0
                    ? 'text-teal-600 font-medium'
                    : 'text-gray-500'
                "
              >
                {{
                  zakatStore.hasTransactionSummary && formData.cash > 0
                    ? 'Pulled from your account balance (you can edit)'
                    : 'Total cash and bank balance'
                }}
              </p>
            </div>

            <!-- Gold -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Gold</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">grams</span>
                <input
                  type="number"
                  v-model.number="formData.gold_grams"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-20 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <p
                v-if="formData.gold_grams > 0 && zakatStore.nisab"
                class="text-xs text-green-600 mt-1 font-medium"
              >
                = {{ formatCurrency(formData.gold_grams * zakatStore.goldPrice) }}
              </p>
            </div>

            <!-- Silver -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Silver</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">grams</span>
                <input
                  type="number"
                  v-model.number="formData.silver_grams"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-20 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <p
                v-if="formData.silver_grams > 0 && zakatStore.nisab"
                class="text-xs text-green-600 mt-1 font-medium"
              >
                = {{ formatCurrency(formData.silver_grams * zakatStore.silverPrice) }}
              </p>
            </div>

            <!-- Equities -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Equities / Stocks</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">AED</span>
                <input
                  type="number"
                  v-model.number="formData.equities"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-14 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <p class="text-xs text-gray-500 mt-1">Market value of your investments</p>
            </div>

            <!-- Inventory -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Business Inventory</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">AED</span>
                <input
                  type="number"
                  v-model.number="formData.inventory"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  class="w-full pl-14 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <p class="text-xs text-gray-500 mt-1">Value of business stock/inventory</p>
            </div>
          </div>
        </div>

        <!-- Liabilities Card -->
        <div class="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
          <h2 class="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
              />
            </svg>
            Liabilities
          </h2>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Debts & Loans</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">AED</span>
              <input
                type="number"
                v-model.number="formData.liabilities"
                min="0"
                step="0.01"
                placeholder="0.00"
                class="w-full pl-14 pr-4 py-3 border border-red-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500"
              />
            </div>
            <p class="text-xs text-gray-500 mt-1">Loans, credit cards, money owed</p>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4">
          <button
            @click="handleCalculate"
            :disabled="zakatStore.calculationLoading || !formData.nisab_type"
            class="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <svg
              v-if="zakatStore.calculationLoading"
              class="animate-spin h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Calculate Zakat</span>
          </button>

          <button
            @click="handleCalculateAndSave"
            :disabled="zakatStore.saveLoading || !formData.nisab_type"
            class="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <svg
              v-if="zakatStore.saveLoading"
              class="animate-spin h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Calculate & Save</span>
          </button>

          <button
            @click="handleReset"
            class="px-6 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      <!-- RIGHT SECTION: Results Panel -->
      <div v-if="zakatStore.hasCalculation" class="space-y-6">
        <!-- Calculation Breakdown -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 class="text-xl font-semibold text-gray-800 mb-6">Calculation Breakdown</h2>

          <div class="space-y-3">
            <!-- Assets Breakdown -->
            <div class="text-sm">
              <div class="flex justify-between py-2">
                <span class="text-gray-600">Cash:</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(parseFloat(zakatStore.calculationResult.cash))
                }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-600">Gold:</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(parseFloat(zakatStore.calculationResult.gold_value_aed))
                }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-600">Silver:</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(parseFloat(zakatStore.calculationResult.silver_value_aed))
                }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-600">Equities:</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(parseFloat(zakatStore.calculationResult.equities))
                }}</span>
              </div>
              <div class="flex justify-between py-2">
                <span class="text-gray-600">Inventory:</span>
                <span class="font-semibold text-gray-900">{{
                  formatCurrency(parseFloat(zakatStore.calculationResult.inventory))
                }}</span>
              </div>
            </div>

            <div class="border-t border-gray-200 my-3"></div>

            <!-- Total Assets -->
            <div class="flex justify-between py-2">
              <span class="text-gray-700 font-medium">Total Assets:</span>
              <span class="font-bold text-gray-900">{{
                formatCurrency(parseFloat(zakatStore.calculationResult.total_assets))
              }}</span>
            </div>

            <!-- Liabilities -->
            <div class="flex justify-between py-2">
              <span class="text-red-600 font-medium">Liabilities:</span>
              <span class="font-bold text-red-600"
                >-{{ formatCurrency(parseFloat(zakatStore.calculationResult.liabilities)) }}</span
              >
            </div>

            <div class="border-t border-gray-200 my-3"></div>

            <!-- Net Wealth -->
            <div class="flex justify-between py-2 bg-gray-50 -mx-6 px-6 py-3 rounded-xl">
              <span class="text-gray-700 font-bold">Net Wealth:</span>
              <span class="font-bold text-gray-900 text-lg">{{
                formatCurrency(parseFloat(zakatStore.calculationResult.net_wealth))
              }}</span>
            </div>
          </div>
        </div>

        <!-- Nisab Check -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">Nisab Status</h3>

          <div class="mb-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-gray-600">
                Nisab ({{
                  zakatStore.calculationResult.nisab_type === 'gold' ? 'Gold' : 'Silver'
                }}):
              </span>
              <span class="font-semibold text-gray-900">{{
                formatCurrency(parseFloat(zakatStore.calculationResult.nisab_threshold))
              }}</span>
            </div>
          </div>

          <div
            v-if="zakatStore.calculationResult.is_above_nisab"
            class="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3"
          >
            <svg
              class="w-6 h-6 text-green-600 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span class="text-green-800 font-medium"
              >Your wealth is above nisab - Zakat is due</span
            >
          </div>

          <div
            v-else
            class="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center gap-3"
          >
            <svg
              class="w-6 h-6 text-gray-600 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span class="text-gray-700 font-medium">Your wealth is below nisab - No Zakat due</span>
          </div>
        </div>

        <!-- Final Result -->
        <div
          class="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-8 text-white"
        >
          <h2 class="text-lg font-medium text-green-100 mb-2">Zakat Due</h2>
          <div class="text-5xl font-bold mb-3">
            {{ formatCurrency(parseFloat(zakatStore.calculationResult.zakat_due)) }}
          </div>
          <p class="text-green-100 text-sm">
            {{
              zakatStore.calculationResult.is_above_nisab
                ? `2.5% of ${formatCurrency(parseFloat(zakatStore.calculationResult.net_wealth))}`
                : 'No Zakat obligation'
            }}
          </p>
        </div>
      </div>

      <!-- Placeholder when no results -->
      <div
        v-else
        class="bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300 p-12 flex items-center justify-center"
      >
        <div class="text-center max-w-sm">
          <div
            class="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-10 h-10 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Calculation Yet</h3>
          <p class="text-gray-500 text-sm">
            Enter your assets and click "Calculate Zakat" to see results
          </p>
        </div>
      </div>
    </div>

    <!-- BOTTOM SECTION: Assessment History -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h2 class="text-xl font-semibold text-gray-800 mb-6">Previous Assessments</h2>

      <div v-if="zakatStore.historyLoading" class="text-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
      </div>

      <div v-else-if="zakatStore.hasHistory" class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Date</th>
              <th class="text-left py-3 px-4 text-sm font-semibold text-gray-700">Nisab Type</th>
              <th class="text-right py-3 px-4 text-sm font-semibold text-gray-700">Total Assets</th>
              <th class="text-right py-3 px-4 text-sm font-semibold text-gray-700">Net Wealth</th>
              <th class="text-right py-3 px-4 text-sm font-semibold text-gray-700">Zakat Due</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="assessment in zakatStore.history"
              :key="assessment.id"
              class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
            >
              <td class="py-4 px-4 text-sm text-gray-900">
                {{ formatDate(assessment.assessment_date) }}
              </td>
              <td class="py-4 px-4">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize"
                  :class="
                    assessment.breakdown.nisab_type === 'gold'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-800'
                  "
                >
                  {{ assessment.breakdown.nisab_type }}
                </span>
              </td>
              <td class="py-4 px-4 text-sm text-gray-900 text-right font-medium">
                {{ formatCurrency(parseFloat(assessment.breakdown.total_assets)) }}
              </td>
              <td class="py-4 px-4 text-sm text-gray-900 text-right font-medium">
                {{ formatCurrency(parseFloat(assessment.breakdown.net_wealth)) }}
              </td>
              <td
                class="py-4 px-4 text-sm font-bold text-right"
                :class="
                  parseFloat(assessment.breakdown.zakat_due) > 0
                    ? 'text-green-600'
                    : 'text-gray-500'
                "
              >
                {{ formatCurrency(parseFloat(assessment.breakdown.zakat_due)) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center py-12">
        <div
          class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">No Saved Assessments</h3>
        <p class="text-gray-500 text-sm">Use "Calculate & Save" to track your Zakat history</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useZakatStore } from '../stores/zakat'

const zakatStore = useZakatStore()

const formData = ref({
  cash: 0,
  gold_grams: 0,
  silver_grams: 0,
  equities: 0,
  inventory: 0,
  liabilities: 0,
  nisab_type: 'gold',
})

onMounted(async () => {
  await Promise.all([
    zakatStore.fetchNisab(),
    zakatStore.fetchHistory(),
    zakatStore.fetchTransactionSummary(),
  ])

  // Auto-fill cash balance from transaction summary
  if (zakatStore.hasTransactionSummary) {
    formData.value.cash = zakatStore.currentBalance
  }
})

// Watch for transaction summary to update (in case it loads after initial mount)
watch(
  () => zakatStore.transactionSummary,
  (newSummary) => {
    if (newSummary && formData.value.cash === 0) {
      formData.value.cash = zakatStore.currentBalance
    }
  },
)

async function handleCalculate() {
  try {
    await zakatStore.calculate(formData.value)
  } catch (error) {
    console.error('Calculation failed:', error)
  }
}

async function handleCalculateAndSave() {
  try {
    await zakatStore.saveAssessment(formData.value)
  } catch (error) {
    console.error('Save failed:', error)
  }
}

function handleReset() {
  formData.value = {
    cash: 0,
    gold_grams: 0,
    silver_grams: 0,
    equities: 0,
    inventory: 0,
    liabilities: 0,
    nisab_type: 'gold',
  }
  zakatStore.clearCalculation()
}

function formatCurrency(value) {
  if (value === null || value === undefined) return 'AED 0.00'
  return new Intl.NumberFormat('en-AE', {
    style: 'currency',
    currency: 'AED',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-AE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}
</script>
