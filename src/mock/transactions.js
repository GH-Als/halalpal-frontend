/**
 * Mock transaction data for development
 * Remove this file when connecting to real backend
 */

export const mockTransactions = [
  {
    id: 1,
    date: '2025-01-27',
    merchant: 'Carrefour Hypermarket',
    category: 'Groceries',
    amount: -245.5,
    currency: 'AED',
    type: 'debit',
  },
  {
    id: 2,
    date: '2025-01-26',
    merchant: 'ADNOC',
    category: 'Transport',
    amount: -180.0,
    currency: 'AED',
    type: 'debit',
  },
  {
    id: 3,
    date: '2025-01-25',
    merchant: 'Netflix',
    category: 'Entertainment',
    amount: -55.0,
    currency: 'AED',
    type: 'debit',
  },
  {
    id: 4,
    date: '2025-01-25',
    merchant: 'Salary Deposit',
    category: 'Income',
    amount: 12000.0,
    currency: 'AED',
    type: 'credit',
  },
  {
    id: 5,
    date: '2025-01-24',
    merchant: 'Spinneys',
    category: 'Groceries',
    amount: -156.75,
    currency: 'AED',
    type: 'debit',
  },
]

export const mockCategories = [
  'All',
  'Groceries',
  'Transport',
  'Entertainment',
  'Dining',
  'Shopping',
  'Bills',
  'Income',
  'Other',
]

export const mockBalance = {
  current: 8650.0,
  available: 8650.0,
  currency: 'AED',
}

export const mockMonthlySpending = {
  total: 3350.25,
  byCategory: {
    Groceries: 890.5,
    Transport: 650.0,
    Dining: 520.75,
    Entertainment: 289.0,
    Shopping: 1000.0,
  },
}
