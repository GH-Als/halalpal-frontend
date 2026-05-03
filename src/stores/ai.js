import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  sendChatMessage,
  getConversations,
  getConversation,
  updateConversationTitle,
  deleteConversation,
  confirmCategoryChange
} from 'src/services/aiService'

export const useAiStore = defineStore('ai', () => {
  const conversations = ref([])
  const currentConversation = ref(null)
  const messages = ref([])
  const loading = ref(false)
  const error = ref(null)
  const pendingConfirmation = ref(null)

  const hasMessages = computed(() => messages.value.length > 0)
  const hasConversations = computed(() => conversations.value.length > 0)

  async function sendMessage(content) {
    loading.value = true
    error.value = null

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: content,
      created_at: new Date().toISOString()
    }
    messages.value.push(userMessage)

    try {
      const response = await sendChatMessage(content, currentConversation.value)

      if (!currentConversation.value) {
        currentConversation.value = response.conversation_id
      }

      const assistantMessage = {
        id: response.message.id,
        role: response.message.role,
        content: response.message.content,
        function_call: response.message.function_call,
        function_response: response.message.function_response,
        created_at: response.message.created_at
      }
      messages.value.push(assistantMessage)

      if (response.requires_confirmation) {
        pendingConfirmation.value = response.confirmation_data
      }

      return response
    } catch (err) {
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        error.value = 'Request timed out. The AI is taking longer than expected. Please try again.'
      } else if (err.response?.status === 500) {
        error.value = err.response?.data?.detail || 'Server error. Please check if the OpenAI API key is configured correctly.'
      } else {
        error.value = err.response?.data?.detail || 'Failed to send message. Please try again.'
      }
      console.error('Error sending message:', err)

      messages.value.pop()

      throw err
    } finally {
      loading.value = false
    }
  }

  async function loadConversations() {
    try {
      const data = await getConversations()
      conversations.value = data
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to load conversations'
      console.error('Error loading conversations:', err)
    }
  }

  async function loadConversation(conversationId) {
    loading.value = true
    error.value = null

    try {
      const data = await getConversation(conversationId)
      currentConversation.value = data.id
      messages.value = data.messages
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to load conversation'
      console.error('Error loading conversation:', err)
    } finally {
      loading.value = false
    }
  }

  async function updateTitle(conversationId, title) {
    try {
      const updated = await updateConversationTitle(conversationId, title)
      const index = conversations.value.findIndex(c => c.id === conversationId)
      if (index !== -1) {
        conversations.value[index] = updated
      }
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to update conversation title'
      console.error('Error updating conversation title:', err)
    }
  }

  async function removeConversation(conversationId) {
    try {
      await deleteConversation(conversationId)
      conversations.value = conversations.value.filter(c => c.id !== conversationId)
      if (currentConversation.value === conversationId) {
        currentConversation.value = null
        messages.value = []
      }
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to delete conversation'
      console.error('Error deleting conversation:', err)
    }
  }

  async function confirmCategory(transactionId, category) {
    if (!currentConversation.value) {
      error.value = 'No active conversation'
      return
    }

    loading.value = true
    error.value = null

    try {
      const result = await confirmCategoryChange(
        transactionId,
        category,
        currentConversation.value
      )

      const confirmationMessage = {
        id: Date.now(),
        role: 'assistant',
        content: result.message,
        created_at: new Date().toISOString()
      }
      messages.value.push(confirmationMessage)

      pendingConfirmation.value = null

      return result
    } catch (err) {
      error.value = err.response?.data?.detail || 'Failed to confirm category change'
      console.error('Error confirming category:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  function startNewConversation() {
    currentConversation.value = null
    messages.value = []
    pendingConfirmation.value = null
    error.value = null
  }

  function clearError() {
    error.value = null
  }

  function cancelConfirmation() {
    pendingConfirmation.value = null
  }

  return {
    conversations,
    currentConversation,
    messages,
    loading,
    error,
    pendingConfirmation,
    hasMessages,
    hasConversations,
    sendMessage,
    loadConversations,
    loadConversation,
    updateTitle,
    removeConversation,
    confirmCategory,
    startNewConversation,
    clearError,
    cancelConfirmation
  }
})
