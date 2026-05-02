import axios from 'axios'

// Configure base instance
const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 60000, 
  headers: {
    'Content-Type': 'application/json',
  }
})

// Request Interceptor: Inject Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response Interceptor: Handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      // Optional: window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

/**
 * Robust retry mechanism with exponential backoff
 */
const withRetry = async (apiCall, retries = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await apiCall()
      return response.data // Automatically unwrap the data
    } catch (error) {
      const isLastAttempt = attempt === retries
      const isServerOrNetworkError = !error.response || error.response.status >= 500

      if (isLastAttempt || !isServerOrNetworkError) {
        // Log detailed error for debugging
        console.error(`[API Error] Final attempt failed:`, error.message)
        throw error
      }

      console.warn(`[API Retry] Attempt ${attempt} failed. Retrying in ${delay}ms...`)
      await new Promise(resolve => setTimeout(resolve, delay))
      delay *= 2 // Exponential backoff (1s, 2s, 4s)
    }
  }
}

/**
 * Chat Session Management
 */
export const createSession = (title = "New Chat") => {
  return withRetry(() => api.post('/chat/session', { title }))
}

export const getSessions = () => {
  return withRetry(() => api.get('/chat/sessions'))
}

export const getSessionMessages = (sessionId) => {
  return withRetry(() => api.get(`/chat/session/${sessionId}`))
}

export const renameSession = (sessionId, title) => {
  return withRetry(() => api.patch(`/chat/session/${sessionId}`, { title }))
}

export const deleteSession = (sessionId) => {
  return withRetry(() => api.delete(`/chat/session/${sessionId}`))
}

/**
 * Send a chat message to the TaxGenie AI
 * @param {string} sessionId - Unique session ID for memory context
 * @param {string} message - User input
 */
export const sendMessage = (sessionId, message) => {
  return withRetry(() => 
    api.post('/chat/message', { 
      session_id: sessionId, 
      message: message 
    })
  )
}

/**
 * Manually trigger a deterministic tax calculation
 * @param {object} profile - The user's complete tax profile
 */
export const getTaxData = (profile) => {
  return withRetry(() => 
    api.post('/tax/calculate', profile)
  )
}

/**
 * Query the RAG engine for specific tax loopholes
 * @param {string} query - The search query
 */
export const getTaxLoopholes = (query) => {
  return withRetry(() => 
    api.get('/tax/loopholes', { params: { query } })
  )
}

export default api
