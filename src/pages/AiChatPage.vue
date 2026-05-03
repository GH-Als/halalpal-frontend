<template>
  <div class="flex flex-col h-[calc(100vh-8rem)]">
    <!-- Page Header -->
    <div class="mb-6 flex-shrink-0">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">AI Assistant</h1>
          <p class="text-gray-600 mt-1">
            Ask questions about your finances, transactions, and Shariah-compliant banking
          </p>
        </div>
        <button
          @click="toggleSidebar"
          class="lg:hidden px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <span>History</span>
        </button>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="error" class="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
      <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div class="flex-1">
        <p class="text-sm text-red-800">{{ error }}</p>
      </div>
      <button @click="clearError" class="text-red-600 hover:text-red-800">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Category Confirmation Dialog -->
    <div v-if="pendingConfirmation" class="mb-4 p-4 bg-teal-50 border border-teal-200 rounded-xl">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div class="flex-1">
          <h4 class="font-semibold text-gray-800 mb-2">Confirmation Required</h4>
          <p class="text-sm text-gray-700 mb-1">
            <span class="font-medium">Category Change:</span>
            <span v-if="pendingConfirmation.current_category">{{ pendingConfirmation.current_category }} → </span>
            <span class="text-teal-700 font-semibold">{{ pendingConfirmation.suggested_category }}</span>
          </p>
          <p class="text-sm text-gray-600 mb-3">{{ pendingConfirmation.reason }}</p>
          <div class="flex gap-2">
            <button
              @click="handleConfirmCategory"
              :disabled="isTyping"
              class="px-4 py-2 bg-teal-600 text-white text-sm rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50"
            >
              Confirm
            </button>
            <button
              @click="handleCancelConfirmation"
              :disabled="isTyping"
              class="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Area with Sidebar -->
    <div class="flex-1 flex gap-4 overflow-hidden">
      <!-- Mobile Sidebar Overlay -->
      <div
        v-if="showSidebar"
        @click="toggleSidebar"
        class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
      ></div>

      <!-- Conversations Sidebar -->
      <div
        :class="[
          'bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden transition-all duration-300',
          'lg:w-80 lg:flex',
          showSidebar ? 'fixed inset-0 z-50 lg:relative' : 'hidden'
        ]"
      >
        <!-- Sidebar Header -->
        <div class="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 class="font-semibold text-gray-800">Conversations</h2>
          <button
            @click="toggleSidebar"
            class="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- New Conversation Button -->
        <div class="p-3 border-b border-gray-200 flex-shrink-0">
          <button
            @click="handleNewConversation"
            class="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            <span>New Chat</span>
          </button>
        </div>

        <!-- Conversations List -->
        <div class="flex-1 overflow-y-auto">
          <div v-if="conversations.length === 0" class="p-4 text-center text-gray-500 text-sm">
            No conversations yet. Start a new chat!
          </div>
          <button
            v-for="conversation in conversations"
            :key="conversation.id"
            @click="handleSelectConversation(conversation.id)"
            :class="[
              'w-full p-4 text-left border-b border-gray-100 hover:bg-gray-50 transition-colors',
              currentConversation === conversation.id ? 'bg-teal-50' : ''
            ]"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-800 truncate">{{ conversation.title }}</p>
                <p class="text-xs text-gray-500 mt-1">
                  {{ conversation.message_count }} {{ conversation.message_count === 1 ? 'message' : 'messages' }}
                </p>
              </div>
              <span class="text-xs text-gray-400 flex-shrink-0">
                {{ formatDate(conversation.updated_at) }}
              </span>
            </div>
          </button>
        </div>
      </div>

      <!-- Chat Container -->
      <div class="flex-1 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden">
      <!-- Messages Area -->
      <div
        ref="messagesContainer"
        class="flex-1 overflow-y-auto p-6 space-y-4 relative"
        @scroll="handleScroll"
      >
        <!-- Empty State -->
        <div v-if="messages.length === 0" class="flex flex-col items-center justify-center h-full text-center py-12">
          <div class="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
            <svg class="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-800 mb-2">Start a conversation</h3>
          <p class="text-gray-600 max-w-md mb-6">
            Ask me anything about your transactions, budget, Zakat calculations, or Shariah-compliant financial advice
          </p>

          <!-- Suggested Questions -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl">
            <button
              v-for="suggestion in suggestedQuestions"
              :key="suggestion"
              @click="sendMessage(suggestion)"
              class="p-4 text-left border-2 border-gray-200 rounded-xl hover:border-teal-500 hover:bg-teal-50 transition-all group"
            >
              <p class="text-sm text-gray-700 group-hover:text-teal-700">{{ suggestion }}</p>
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div
          v-for="message in messages"
          :key="message.id"
          :class="[
            'flex',
            message.role === 'user' ? 'justify-end' : 'justify-start'
          ]"
        >
          <!-- AI Message -->
          <div
            v-if="message.role === 'assistant'"
            class="flex gap-3 max-w-[80%] md:max-w-[70%]"
          >
            <div class="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <div class="bg-gray-100 rounded-2xl rounded-tl-sm p-4">
              <div class="markdown-content text-gray-800 text-sm leading-relaxed" v-html="renderMarkdown(message.content)"></div>
              <span class="text-xs text-gray-500 mt-2 block">{{ formatTime(message.created_at) }}</span>
            </div>
          </div>

          <!-- User Message -->
          <div
            v-else
            class="flex gap-3 max-w-[80%] md:max-w-[70%] flex-row-reverse"
          >
            <div class="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div class="bg-teal-600 rounded-2xl rounded-tr-sm p-4">
              <p class="text-white text-sm leading-relaxed">{{ message.content }}</p>
              <span class="text-xs text-teal-100 mt-2 block">{{ formatTime(message.created_at) }}</span>
            </div>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isTyping" class="flex gap-3 max-w-[80%] md:max-w-[70%]">
          <div class="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
              />
            </svg>
          </div>
          <div class="bg-gray-100 rounded-2xl rounded-tl-sm p-4">
            <div class="flex gap-1">
              <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
              <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
              <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
            </div>
          </div>
        </div>

      <!-- Scroll to Bottom Button -->
      <transition name="fade">
        <button
          v-if="showScrollButton"
          @click="scrollToBottom(true)"
          class="absolute bottom-6 right-6 bg-teal-600 text-white p-3 rounded-full shadow-xl hover:bg-teal-700 hover:scale-110 transition-all duration-200 z-50"
          title="Scroll to bottom"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      </transition>
      </div>

      <!-- Input Area -->
      <div class="border-t border-gray-200 p-4 bg-gray-50 flex-shrink-0">
        <form @submit.prevent="handleSubmit" class="flex gap-3">
          <input
            v-model="inputMessage"
            type="text"
            placeholder="Ask about your transactions, budget, or Zakat..."
            class="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            :disabled="isTyping"
          />
          <button
            type="submit"
            :disabled="!inputMessage.trim() || isTyping"
            class="px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
          >
            <span class="hidden sm:inline">Send</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </form>

        <!-- Quick Actions -->
        <div class="mt-3 flex flex-wrap gap-2">
          <button
            v-for="action in quickActions"
            :key="action"
            @click="sendMessage(action)"
            :disabled="isTyping"
            class="px-3 py-1.5 text-xs bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-teal-500 transition-colors disabled:opacity-50"
          >
            {{ action }}
          </button>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, computed, onMounted, watch } from 'vue'
import { useAiStore } from '../stores/ai'
import { marked } from 'marked'

const aiStore = useAiStore()

// Configure marked options
marked.setOptions({
  breaks: true,
  gfm: true
})

// Local state
const inputMessage = ref('')
const messagesContainer = ref(null)
const showSidebar = ref(false)
const isUserScrolling = ref(false)
const showScrollButton = ref(false)

// Computed state from store
const messages = computed(() => aiStore.messages)
const conversations = computed(() => aiStore.conversations)
const currentConversation = computed(() => aiStore.currentConversation)
const isTyping = computed(() => aiStore.loading)
const error = computed(() => aiStore.error)
const pendingConfirmation = computed(() => aiStore.pendingConfirmation)

// Suggested questions for empty state
const suggestedQuestions = [
  'What were my expenses last month?',
  'How much Zakat do I owe?',
  'Show me my largest transactions',
  'What is my current account balance?'
]

// Quick action buttons
const quickActions = [
  'Summary',
  'Budget tips',
  'Zakat help'
]

// Methods
const handleSubmit = () => {
  if (!inputMessage.value.trim() || isTyping.value) return
  sendMessage(inputMessage.value)
}

const sendMessage = async (content) => {
  if (!content.trim()) return

  inputMessage.value = ''
  isUserScrolling.value = false

  await nextTick()
  scrollToBottom(false)

  try {
    await aiStore.sendMessage(content)
  } catch (error) {
    console.error('Failed to send message:', error)
  }
}

const handleConfirmCategory = async () => {
  if (!pendingConfirmation.value) return

  try {
    isUserScrolling.value = false
    await aiStore.confirmCategory(
      pendingConfirmation.value.transaction_id,
      pendingConfirmation.value.suggested_category
    )
  } catch (error) {
    console.error('Failed to confirm category:', error)
  }
}

const handleCancelConfirmation = () => {
  aiStore.cancelConfirmation()
}

const scrollToBottom = (smooth = true) => {
  if (messagesContainer.value) {
    const scrollOptions = {
      top: messagesContainer.value.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto'
    }
    messagesContainer.value.scrollTo(scrollOptions)
    isUserScrolling.value = false
    showScrollButton.value = false
  }
}

const checkIfAtBottom = () => {
  if (!messagesContainer.value) return true

  const container = messagesContainer.value
  const threshold = 100
  const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight

  return distanceFromBottom <= threshold
}

const handleScroll = () => {
  if (!messagesContainer.value) return

  const atBottom = checkIfAtBottom()
  showScrollButton.value = !atBottom

  if (!atBottom) {
    isUserScrolling.value = true
  } else {
    isUserScrolling.value = false
  }
}

const formatTime = (timestamp) => {
  if (!timestamp) return 'Just now'

  const now = new Date()
  const messageDate = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
  const diffInMinutes = Math.floor((now - messageDate) / 60000)

  if (diffInMinutes < 1) return 'Just now'
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) return `${diffInHours}h ago`

  return messageDate.toLocaleTimeString('en-AE', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

const clearError = () => {
  aiStore.clearError()
}

const renderMarkdown = (content) => {
  return marked.parse(content || '')
}

const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value
}

const handleNewConversation = () => {
  aiStore.startNewConversation()
  showSidebar.value = false
  isUserScrolling.value = false
  showScrollButton.value = false
}

const handleSelectConversation = async (conversationId) => {
  try {
    await aiStore.loadConversation(conversationId)
    showSidebar.value = false
    isUserScrolling.value = false
    await nextTick()
    scrollToBottom(false)
  } catch (error) {
    console.error('Failed to load conversation:', error)
  }
}

const formatDate = (timestamp) => {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  const now = new Date()
  const diffInMs = now - date
  const diffInHours = diffInMs / (1000 * 60 * 60)
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24)

  if (diffInHours < 24) {
    return 'Today'
  } else if (diffInDays < 2) {
    return 'Yesterday'
  } else if (diffInDays < 7) {
    return `${Math.floor(diffInDays)}d ago`
  } else {
    return date.toLocaleDateString('en-AE', { month: 'short', day: 'numeric' })
  }
}

// Watch messages and auto-scroll when new messages arrive
watch(
  () => messages.value.length,
  async () => {
    if (!isUserScrolling.value || isTyping.value) {
      await nextTick()
      scrollToBottom(true)
    }
  }
)

// Watch loading state to auto-scroll when AI starts typing
watch(
  () => isTyping.value,
  async (newValue) => {
    if (newValue) {
      await nextTick()
      scrollToBottom(true)
    }
  }
)

onMounted(async () => {
  await aiStore.loadConversations()
  await nextTick()
  scrollToBottom(false)
})
</script>

<style scoped>
/* Fade transition for scroll button */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.markdown-content {
  line-height: 1.6;
}

.markdown-content :deep(p) {
  margin-bottom: 0.75rem;
}

.markdown-content :deep(p:last-child) {
  margin-bottom: 0;
}

.markdown-content :deep(strong) {
  font-weight: 600;
  color: #1f2937;
}

.markdown-content :deep(ul) {
  list-style-type: disc;
  margin-left: 1.25rem;
  margin-bottom: 0.75rem;
}

.markdown-content :deep(ol) {
  list-style-type: decimal;
  margin-left: 1.25rem;
  margin-bottom: 0.75rem;
}

.markdown-content :deep(li) {
  margin-bottom: 0.25rem;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3),
.markdown-content :deep(h4) {
  font-weight: 600;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
  color: #111827;
}

.markdown-content :deep(h1) {
  font-size: 1.25rem;
}

.markdown-content :deep(h2) {
  font-size: 1.125rem;
}

.markdown-content :deep(h3) {
  font-size: 1rem;
}

.markdown-content :deep(code) {
  background-color: #f3f4f6;
  padding: 0.125rem 0.25rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
  font-family: 'Courier New', monospace;
}

.markdown-content :deep(pre) {
  background-color: #f3f4f6;
  padding: 0.75rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin-bottom: 0.75rem;
}

.markdown-content :deep(pre code) {
  background-color: transparent;
  padding: 0;
}

.markdown-content :deep(blockquote) {
  border-left: 3px solid #0d9488;
  padding-left: 1rem;
  margin-left: 0;
  margin-bottom: 0.75rem;
  color: #4b5563;
  font-style: italic;
}

.markdown-content :deep(a) {
  color: #0d9488;
  text-decoration: underline;
}

.markdown-content :deep(a:hover) {
  color: #0f766e;
}

.markdown-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 0.75rem;
}

.markdown-content :deep(th),
.markdown-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 0.5rem;
  text-align: left;
}

.markdown-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}

.markdown-content :deep(hr) {
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 1rem 0;
}
</style>
