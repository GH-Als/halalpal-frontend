import api from './api'

export async function sendChatMessage(message, conversationId = null) {
  const response = await api.post(
    '/api/ai/chat',
    {
      message,
      conversation_id: conversationId,
    },
    {
      timeout: 60000,
    },
  )
  return response.data
}

export async function getConversations() {
  const response = await api.get('/api/ai/conversations')
  return response.data
}

export async function getConversation(conversationId) {
  const response = await api.get(`/api/ai/conversations/${conversationId}`)
  return response.data
}

export async function updateConversationTitle(conversationId, title) {
  const response = await api.patch(`/api/ai/conversations/${conversationId}`, {
    title,
  })
  return response.data
}

export async function deleteConversation(conversationId) {
  await api.delete(`/api/ai/conversations/${conversationId}`)
}

export async function confirmCategoryChange(transactionId, category, conversationId) {
  const response = await api.post('/api/ai/confirm-category', {
    transaction_id: transactionId,
    category,
    conversation_id: conversationId,
  })
  return response.data
}
