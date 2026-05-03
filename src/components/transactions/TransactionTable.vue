<template>
  <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
    <!-- Loading State -->
    <div v-if="loading" class="p-12 text-center">
      <div
        class="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-teal-600"
      ></div>
      <p class="mt-4 text-gray-600">Loading transactions...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!loading && transactions.length === 0" class="p-12 text-center">
      <svg
        class="mx-auto h-16 w-16 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      <h3 class="mt-4 text-lg font-semibold text-gray-900">No transactions found</h3>
      <p class="mt-2 text-gray-600">Try adjusting your filters or add some transactions</p>
    </div>

    <!-- Transactions Table -->
    <div v-else class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr>
            <th
              class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
            >
              Date
            </th>
            <th
              class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
            >
              Details
            </th>
            <th
              class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
            >
              Category
            </th>
            <th
              class="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider"
            >
              Amount
            </th>
            <th
              class="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr
            v-for="transaction in transactions"
            :key="transaction.id"
            class="hover:bg-gray-50 transition-colors"
          >
            <!-- Date -->
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              {{ formatDate(transaction.date) }}
            </td>

            <!-- Merchant -->
            <td class="px-6 py-4 text-sm text-gray-900">
              <div v-if="transaction.description" class="text-gray-500 text-xs mt-1">
                {{ transaction.description }}
              </div>
            </td>

            <!-- Category (Editable) -->
            <td class="px-6 py-4 whitespace-nowrap">
              <div v-if="editingId === transaction.id" class="flex items-center gap-2">
                <select
                  v-model="editCategory"
                  class="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  @keyup.enter="saveCategory(transaction.id)"
                  @keyup.escape="cancelEdit"
                >
                  <option value="Groceries">Groceries</option>
                  <option value="Transport">Transport</option>
                  <option value="Dining">Dining</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Bills">Bills</option>
                  <option value="Income">Income</option>
                </select>
                <button
                  @click="saveCategory(transaction.id)"
                  class="p-1 text-green-600 hover:text-green-700"
                  title="Save"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </button>
                <button
                  @click="cancelEdit"
                  class="p-1 text-gray-600 hover:text-gray-700"
                  title="Cancel"
                >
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
              <button
                v-else
                @click="startEdit(transaction)"
                class="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors"
              >
                {{ transaction.category }}
                <svg class="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
            </td>

            <!-- Amount -->
            <td class="px-6 py-4 whitespace-nowrap text-right">
              <span
                :class="[
                  'text-sm font-semibold',
                  parseFloat(transaction.amount) >= 0 ? 'text-green-600' : 'text-red-600',
                ]"
              >
                {{ formatAmount(transaction.amount, transaction.currency) }}
              </span>
            </td>

            <!-- Actions -->
            <td class="px-6 py-4 whitespace-nowrap text-center">
              <button
                @click="confirmDelete(transaction)"
                class="text-red-600 hover:text-red-700 transition-colors"
                title="Delete transaction"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Delete Confirmation Dialog -->
    <div
      v-if="showDeleteDialog"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="cancelDelete"
    >
      <div class="bg-white rounded-2xl p-6 max-w-md w-full">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">Delete Transaction</h3>
        <p class="text-gray-600 mb-6">
          Are you sure you want to delete this transaction? This action cannot be undone.
        </p>
        <div v-if="transactionToDelete" class="bg-gray-50 rounded-lg p-4 mb-6">
          <div class="flex justify-between items-start">
            <div>
              <p class="font-medium text-gray-900">{{ transactionToDelete.merchant }}</p>
              <p class="text-sm text-gray-500">{{ transactionToDelete.category }}</p>
            </div>
            <p
              :class="[
                'font-semibold',
                parseFloat(transactionToDelete.amount) >= 0 ? 'text-green-600' : 'text-red-600',
              ]"
            >
              {{ formatAmount(transactionToDelete.amount, transactionToDelete.currency) }}
            </p>
          </div>
        </div>
        <div class="flex gap-3">
          <button
            @click="deleteTransaction"
            :disabled="deleting"
            class="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
          >
            {{ deleting ? 'Deleting...' : 'Delete' }}
          </button>
          <button
            @click="cancelDelete"
            :disabled="deleting"
            class="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  transactions: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update-category', 'delete'])

// Category editing
const editingId = ref(null)
const editCategory = ref('')

function startEdit(transaction) {
  editingId.value = transaction.id
  editCategory.value = transaction.category
}

function cancelEdit() {
  editingId.value = null
  editCategory.value = ''
}

async function saveCategory(transactionId) {
  if (editCategory.value) {
    emit('update-category', { id: transactionId, category: editCategory.value })
    cancelEdit()
  }
}

// Delete confirmation
const showDeleteDialog = ref(false)
const transactionToDelete = ref(null)
const deleting = ref(false)

function confirmDelete(transaction) {
  transactionToDelete.value = transaction
  showDeleteDialog.value = true
}

function cancelDelete() {
  showDeleteDialog.value = false
  transactionToDelete.value = null
  deleting.value = false
}

async function deleteTransaction() {
  if (transactionToDelete.value) {
    deleting.value = true
    emit('delete', transactionToDelete.value.id)
    // Dialog will be closed by parent after successful deletion
    setTimeout(() => {
      cancelDelete()
    }, 500)
  }
}

// Formatting helpers
function formatDate(dateString) {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-AE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatAmount(amount, currency = 'AED') {
  const numAmount = parseFloat(amount)
  const absAmount = Math.abs(numAmount)
  const formatted = absAmount.toLocaleString('en-AE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const sign = numAmount >= 0 ? '+' : '-'
  return `${sign}${formatted} ${currency}`
}
</script>
