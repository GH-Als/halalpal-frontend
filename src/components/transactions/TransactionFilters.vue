<template>
  <div class="bg-white rounded-2xl shadow-sm p-6 mb-6">
    <h3 class="text-lg font-semibold text-gray-800 mb-4">Filters</h3>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <!-- Search Input -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <input
          v-model="localFilters.search"
          type="text"
          placeholder="Search merchant or description..."
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          @keyup.enter="applyFilters"
        />
      </div>

      <!-- Category Select -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Category
        </label>
        <select
          v-model="localFilters.category"
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        >
          <option :value="null">All Categories</option>
          <option value="Groceries">Groceries</option>
          <option value="Transport">Transport</option>
          <option value="Dining">Dining</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Income">Income</option>
        </select>
      </div>

      <!-- Start Date -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Start Date
        </label>
        <input
          v-model="localFilters.start_date"
          type="date"
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>

      <!-- End Date -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          End Date
        </label>
        <input
          v-model="localFilters.end_date"
          type="date"
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>

      <!-- Min Amount -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Min Amount (AED)
        </label>
        <input
          v-model.number="localFilters.min_amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>

      <!-- Max Amount -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">
          Max Amount (AED)
        </label>
        <input
          v-model.number="localFilters.max_amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-wrap gap-3 mt-6">
      <button
        @click="applyFilters"
        class="px-6 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium"
      >
        Apply Filters
      </button>
      <button
        @click="clearFilters"
        class="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
      >
        Clear Filters
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  filters: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['apply', 'clear'])

// Local filters to avoid directly mutating props
const localFilters = ref({
  search: props.filters.search,
  category: props.filters.category,
  start_date: props.filters.start_date,
  end_date: props.filters.end_date,
  min_amount: props.filters.min_amount,
  max_amount: props.filters.max_amount
})

// Watch for external filter changes
watch(() => props.filters, (newFilters) => {
  localFilters.value = {
    search: newFilters.search,
    category: newFilters.category,
    start_date: newFilters.start_date,
    end_date: newFilters.end_date,
    min_amount: newFilters.min_amount,
    max_amount: newFilters.max_amount
  }
}, { deep: true })

function applyFilters() {
  emit('apply', { ...localFilters.value })
}

function clearFilters() {
  localFilters.value = {
    search: null,
    category: null,
    start_date: null,
    end_date: null,
    min_amount: null,
    max_amount: null
  }
  emit('clear')
}
</script>
