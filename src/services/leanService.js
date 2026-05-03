import api from './api'

/**
 * Lean Banking Service
 * Handles all Lean Tech Open Banking API calls
 */

export const leanService = {
  /**
   * Get all bank connections for the current user
   * @returns {Promise} Bank connections response
   */
  async getConnections() {
    try {
      const response = await api.get('/api/banking/connections')
      return response.data
    } catch (error) {
      console.error('Error fetching bank connections:', error)
      throw error
    }
  },

  /**
   * Initiate bank connection flow
   * @param {string} bankIdentifier - Bank identifier (default: LEAN_MB1 for sandbox)
   * @returns {Promise} Auth URL response
   */
  async initiateBankConnection(bankIdentifier = 'LEAN_MB1') {
    try {
      const response = await api.post('/api/banking/connect', null, {
        params: { bank_identifier: bankIdentifier },
      })
      return response.data
    } catch (error) {
      console.error('Error initiating bank connection:', error)
      throw error
    }
  },

  /**
   * Handle OAuth callback from Lean
   * @param {string} code - Authorization code from Lean
   * @param {string} state - State parameter
   * @returns {Promise} Connection and sync result
   */
  async handleCallback(code, state) {
    try {
      const response = await api.get('/api/banking/callback', {
        params: { code, state },
      })
      return response.data
    } catch (error) {
      console.error('Error handling OAuth callback:', error)
      throw error
    }
  },

  /**
   * Sync bank data (accounts and transactions)
   * @param {string} connectionId - Bank connection ID
   * @param {number} days - Number of days to sync (default: 90)
   * @returns {Promise} Sync result
   */
  async syncBankData(connectionId, days = 90) {
    try {
      // Use longer timeout (60s) for sync as it can process many transactions
      const response = await api.post(
        '/api/banking/sync',
        {
          connection_id: connectionId,
          days,
        },
        {
          timeout: 60000, // 60 seconds
        },
      )
      return response.data
    } catch (error) {
      console.error('Error syncing bank data:', error)
      throw error
    }
  },

  /**
   * Disconnect a bank connection
   * @param {string} connectionId - Bank connection ID
   * @returns {Promise} Success response
   */
  async disconnectBank(connectionId) {
    try {
      const response = await api.delete('/api/banking/disconnect', {
        data: {
          connection_id: connectionId,
        },
      })
      return response.data
    } catch (error) {
      console.error('Error disconnecting bank:', error)
      throw error
    }
  },

  /**
   * Get connection status
   * @returns {Promise} Connection status summary
   */
  async getConnectionStatus() {
    try {
      const response = await api.get('/api/banking/status')
      return response.data
    } catch (error) {
      console.error('Error fetching connection status:', error)
      throw error
    }
  },

  /**
   * Get customer access token for Lean Link SDK
   * @returns {Promise} Customer token response
   */
  async getCustomerToken() {
    try {
      const response = await api.get('/api/banking/customer-token')
      return response.data
    } catch (error) {
      console.error('Error getting customer token:', error)
      throw error
    }
  },

  /**
   * Save entity after successful Lean Link SDK connection
   * @param {object} entityData - Entity data from Lean
   * @returns {Promise} Save result
   */
  async saveEntity(entityData) {
    try {
      // Use longer timeout (60s) for save-entity as it syncs accounts/transactions
      const response = await api.post('/api/banking/save-entity', entityData, {
        timeout: 60000, // 60 seconds
      })
      return response.data
    } catch (error) {
      console.error('Error saving entity:', error)
      throw error
    }
  },

  /**
   * Connect to a bank using Lean Link SDK (or mock mode)
   * @param {string} bankIdentifier - Bank identifier
   * @returns {Promise} Promise that resolves when connection is complete
   */
  async connectBankWithSDK(bankIdentifier = 'LEAN_MB1') {
    return new Promise(async (resolve, reject) => {
      try {
        // Get customer token first
        let access_token = null
        let customer_id = null

        try {
          const tokenResponse = await this.getCustomerToken()
          console.log('Customer token response:', tokenResponse)
          access_token = tokenResponse.access_token
          customer_id = tokenResponse.customer_id
        } catch (error) {
          console.error('Could not get customer token:', error)
          throw new Error('Failed to initialize bank connection. Please try again.')
        }

        // customer_id is required
        if (!customer_id) {
          console.error('No customer_id received from backend')
          throw new Error('Missing customer identifier. Please try again.')
        }

        console.log('Using customer_id:', customer_id)

        // Check if in mock mode (customer_id starts with "mock_")
        const isMockMode = customer_id.startsWith('mock_')

        if (isMockMode) {
          console.log('MOCK MODE DETECTED: Simulating bank connection')

          // Simulate a slight delay for realistic UX
          await new Promise((resolve) => setTimeout(resolve, 1500))

          // Generate mock entity ID
          const mockEntityId = `mock_entity_${Math.random().toString(36).substr(2, 12)}`

          // Simulate successful connection
          const entityData = {
            entity_id: mockEntityId,
            customer_id: customer_id,
            bank_identifier: bankIdentifier,
            bank_name: 'Mock Bank (Test Mode)',
          }

          console.log('MOCK MODE: Simulated connection success, saving entity:', entityData)

          try {
            const result = await this.saveEntity(entityData)
            console.log('MOCK MODE: Entity saved successfully:', result)
            resolve(result)
          } catch (error) {
            console.error('MOCK MODE: Failed to save entity:', error)
            reject(error)
          }
        } else {
          // Real Lean SDK mode
          // Check if Lean SDK is loaded
          if (typeof window.Lean === 'undefined') {
            console.error('Lean SDK not loaded! window.Lean is undefined')
            throw new Error('Lean Link SDK not loaded')
          }

          console.log('Lean SDK loaded successfully:', window.Lean)

          // Configure Lean Link SDK
          const config = {
            app_token: import.meta.env.VITE_LEAN_APP_ID || 'ae58a247-9bd6-496c-921d-5477222651dc',
            customer_id: customer_id,
            permissions: ['identity', 'accounts', 'balance', 'transactions'],
            // bank_identifier: bankIdentifier,  // Commented out to show all available banks
            sandbox: true,
            callback: async (response) => {
              console.log('Lean SDK callback response:', response)

              if (response.status === 'SUCCESS') {
                try {
                  // In OAuth mode, entity_id may not be in the callback
                  // Backend will fetch it from Lean API using customer_id
                  const entityData = {
                    customer_id: customer_id,
                    bank_identifier: response.bank?.bank_identifier || bankIdentifier,
                    bank_name:
                      response.bank?.name || response.bank?.bank_identifier || 'Unknown Bank',
                    lean_correlation_id: response.lean_correlation_id,
                  }

                  // Only include entity_id if present in response
                  if (response.entity_id) {
                    entityData.entity_id = response.entity_id
                  }

                  console.log('Saving entity with data:', entityData)

                  const result = await this.saveEntity(entityData)
                  console.log('Bank connection successful, entity saved:', result)
                  resolve(result)
                } catch (error) {
                  console.error('Error saving entity after successful connection:', error)
                  reject(error)
                }
              } else if (response.status === 'CANCELLED') {
                reject(new Error('Bank connection was cancelled'))
              } else if (response.status === 'ERROR') {
                reject(new Error(response.message || 'Failed to connect bank'))
              }
            },
          }

          // Add access_token only if available
          if (access_token) {
            config.access_token = access_token
          }

          console.log('Calling Lean.connect with config:', {
            ...config,
            access_token: config.access_token ? '***REDACTED***' : undefined,
          })

          window.Lean.connect(config)
        }
      } catch (error) {
        reject(error)
      }
    })
  },
}

export default leanService
