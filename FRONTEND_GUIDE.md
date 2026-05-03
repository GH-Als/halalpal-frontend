# HalalPal Frontend Development Guide

## Current Status

✅ Quasar project initialized
✅ Vue 3 with Composition API setup
✅ Dependencies installed
⏳ Ready for development

## Development Priority

### Phase 1: Foundation (Start Here)

1. **Router Setup**
   - Define all routes
   - Set up route guards
   - Configure layouts

2. **Layouts**
   - MainLayout with sidebar navigation
   - AuthLayout for login/signup

3. **Mock Data**
   - Create sample transactions
   - Create sample user data
   - Create sample stock data

### Phase 2: Authentication UI

1. Login page with form validation
2. Signup page with form validation
3. Mock authentication store (Pinia)
4. Protected route navigation

### Phase 3: Dashboard

1. Create card components (Balance, Spending, Zakat Status)
2. Add basic charts (can use placeholder data)
3. Recent transactions preview

### Phase 4: Transactions Page

1. Transaction table with mock data
2. Search functionality
3. Filter by category, date, amount
4. Pagination

### Phase 5: Other Pages

1. Zakat calculator UI
2. Investing/stocks page
3. Settings page

## Mock Data Examples

### Sample Transaction

```javascript
{
  id: 1,
  date: '2025-01-15',
  merchant: 'Carrefour',
  category: 'Groceries',
  amount: -245.50,
  currency: 'AED',
  type: 'debit'
}
```

### Sample User

```javascript
{
  id: 1,
  email: 'user@example.com',
  name: 'Ahmed',
  balance: 5000,
  monthly_spending: 3200
}
```

## Styling Guidelines

- Use Quasar components first
- Add custom CSS only when needed
- Follow mobile-first approach
- Use q-pa-md, q-ma-md for spacing
- Consistent card shadows and borders

## Common Quasar Patterns

### Responsive Grid

```vue
<div class="row q-col-gutter-md">
  <div class="col-12 col-md-6">
    <q-card>Card 1</q-card>
  </div>
  <div class="col-12 col-md-6">
    <q-card>Card 2</q-card>
  </div>
</div>
```

### Loading State

```vue
<q-inner-loading :showing="loading">
  <q-spinner-gears size="50px" color="primary" />
</q-inner-loading>
```

## Next Developer Actions

1. Run `quasar dev` to start dev server
2. Open http://localhost:9000
3. Start with router configuration
4. Build MainLayout
5. Create mock data files
