import { defineStore } from 'pinia'
import leanService from '../services/leanService'

export const useBankingStore = defineStore('banking', {
  state: () => ({
    connections: [],
    loading: false,
    error: null,
    syncLoading: false,
    syncError: null,
    connectionStatus: {
      total_connections: 0,
      active_connections: 0,
      has_active_connection: false,
    },
    lastSyncResult: null,
    syncPollingInterval: null, // For auto-polling during sync
  }),

  getters: {
    hasActiveConnection: (state) => state.connectionStatus.has_active_connection,
    activeConnections: (state) => state.connections.filter((conn) => conn.status === 'active'),
    syncingConnections: (state) => state.connections.filter((conn) => conn.status === 'syncing'),
    hasSyncingConnection: (state) => state.connections.some((conn) => conn.status === 'syncing'),
    totalConnections: (state) => state.connections.length,
    isConnecting: (state) => state.loading,
    isSyncing: (state) => state.syncLoading || state.connections.some((conn) => conn.status === 'syncing'),
    lastSyncTime: (state) => {
      if (!state.connections.length) return null
      const sorted = [...state.connections].sort(
        (a, b) => new Date(b.updated_at) - new Date(a.updated_at),
      )
      return sorted[0]?.updated_at
    },
    getConnectionByBankIdentifier: (state) => (bankIdentifier) => {
      // Get all connections for this bank
      const connections = state.connections.filter((conn) => conn.bank_identifier === bankIdentifier)
      if (!connections.length) return null

      // Prefer active connections first, then syncing, then sort by most recent
      const activeConnections = connections.filter(conn => conn.status === 'active')
      if (activeConnections.length) {
        // Return most recent active connection
        return activeConnections.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
      }

      // Check for syncing connections
      const syncingConnections = connections.filter(conn => conn.status === 'syncing')
      if (syncingConnections.length) {
        return syncingConnections.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
      }

      // If no active or syncing, return most recent regardless of status
      return connections.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
    },
    hasConnectionForBank: (state) => (bankIdentifier) => {
      return state.connections.some((conn) =>
        conn.bank_identifier === bankIdentifier && conn.status === 'active'
      )
    },
  },

  actions: {
    /**
     * Fetch all bank connections
     */
    async fetchConnections() {
      this.loading = true
      this.error = null

      try {
        const response = await leanService.getConnections()
        this.connections = response.connections || []
        return response
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to fetch bank connections'
        console.error('Error fetching connections:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Fetch connection status
     */
    async fetchConnectionStatus() {
      try {
        const response = await leanService.getConnectionStatus()
        this.connectionStatus = response
        return response
      } catch (error) {
        console.error('Error fetching connection status:', error)
        throw error
      }
    },

    /**
     * Initiate bank connection using Lean Link SDK
     */
    async connectBank(bankIdentifier = 'LEAN_MB1') {
      this.loading = true
      this.error = null

      try {
        const result = await leanService.connectBankWithSDK(bankIdentifier)

        // Update sync result from the connection response
        if (result.sync) {
          this.lastSyncResult = result.sync
        }

        // Refresh connections and status after successful connection
        await this.fetchConnections()
        await this.fetchConnectionStatus()

        // Start polling if connection is syncing
        if (this.hasSyncingConnection) {
          this.startSyncPolling()
        }

        return result
      } catch (error) {
        this.error = error.response?.data?.detail || error.message || 'Failed to connect bank'
        console.error('Error connecting bank:', error)

        // Refresh connections even on error/cancellation to catch any partial state changes
        try {
          await this.fetchConnections()
          await this.fetchConnectionStatus()
        } catch (refreshError) {
          console.error('Error refreshing connections after failed connection:', refreshError)
        }

        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Sync bank data
     */
    async syncBankData(connectionId, days = 90) {
      this.syncLoading = true
      this.syncError = null

      try {
        const response = await leanService.syncBankData(connectionId, days)
        this.lastSyncResult = response

        // Refresh connections to update last_synced_at and status
        await this.fetchConnections()

        // Start polling if sync is in progress
        if (this.hasSyncingConnection) {
          this.startSyncPolling()
        }

        return response
      } catch (error) {
        this.syncError = error.response?.data?.detail || 'Failed to sync bank data'
        console.error('Error syncing bank data:', error)
        throw error
      } finally {
        this.syncLoading = false
      }
    },

    /**
     * Sync all active connections
     */
    async syncAllConnections(days = 90) {
      const activeConns = this.activeConnections

      if (!activeConns.length) {
        throw new Error('No active bank connections to sync')
      }

      this.syncLoading = true
      this.syncError = null

      try {
        const results = await Promise.all(
          activeConns.map((conn) => leanService.syncBankData(conn.id, days)),
        )

        this.lastSyncResult = {
          success: true,
          accounts_synced: results.reduce((sum, r) => sum + r.accounts_synced, 0),
          transactions_synced: results.reduce((sum, r) => sum + r.transactions_synced, 0),
          message: `Synced ${results.length} bank connection(s)`,
        }

        // Refresh connections
        await this.fetchConnections()

        return this.lastSyncResult
      } catch (error) {
        this.syncError = error.response?.data?.detail || 'Failed to sync bank connections'
        console.error('Error syncing all connections:', error)
        throw error
      } finally {
        this.syncLoading = false
      }
    },

    /**
     * Disconnect bank
     */
    async disconnectBank(connectionId) {
      this.loading = true
      this.error = null

      try {
        const response = await leanService.disconnectBank(connectionId)

        // Refresh connections after disconnect
        await this.fetchConnections()
        await this.fetchConnectionStatus()

        return response
      } catch (error) {
        this.error = error.response?.data?.detail || 'Failed to disconnect bank'
        console.error('Error disconnecting bank:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    /**
     * Start polling for connection status updates when syncing
     */
    startSyncPolling() {
      // Don't start if already polling
      if (this.syncPollingInterval) return

      console.log('[Banking Store] Starting sync polling...')

      // Poll every 3 seconds
      this.syncPollingInterval = setInterval(async () => {
        try {
          await this.fetchConnections()

          // Stop polling if no connections are syncing
          if (!this.hasSyncingConnection) {
            console.log('[Banking Store] No more syncing connections, stopping poll')
            this.stopSyncPolling()
          }
        } catch (error) {
          console.error('[Banking Store] Error during sync polling:', error)
        }
      }, 3000)
    },

    /**
     * Stop polling for connection status updates
     */
    stopSyncPolling() {
      if (this.syncPollingInterval) {
        console.log('[Banking Store] Stopping sync polling')
        clearInterval(this.syncPollingInterval)
        this.syncPollingInterval = null
      }
    },

    /**
     * Reset store state
     */
    reset() {
      this.stopSyncPolling() // Clear any polling intervals
      this.connections = []
      this.loading = false
      this.error = null
      this.syncLoading = false
      this.syncError = null
      this.connectionStatus = {
        total_connections: 0,
        active_connections: 0,
        has_active_connection: false,
      }
      this.lastSyncResult = null
    },
  },
})
