import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

router.beforeEach((to, from, next) => {
  const accessToken = localStorage.getItem('access_token')
  const user = localStorage.getItem('user')
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)

  // Check if route requires authentication
  if (requiresAuth) {
    // If no token or no user data, redirect to login
    if (!accessToken || !user) {
      // Clear any stale data
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')

      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
      return
    }

    // Token exists, allow access
    next()
  } else {
    // Public route
    if (accessToken && (to.path === '/login' || to.path === '/signup')) {
      // Already logged in, redirect to dashboard
      next({ name: 'dashboard' })
    } else {
      next()
    }
  }
})

export default router
