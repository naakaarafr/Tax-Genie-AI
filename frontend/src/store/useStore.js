import { create } from 'zustand'

const useStore = create((set, get) => ({
  // ── UI State ─────────────────────────────────────────────────────────
  uiMode: 'landing', // 'landing' | 'chat'
  setUiMode: (mode) => set({ uiMode: mode }),

  // ── Session ──────────────────────────────────────────────────────────
  sessionId: crypto.randomUUID(),

  // ── Chat ─────────────────────────────────────────────────────────────
  sessions: [],
  activeSessionId: null,
  messages: [],
  isTyping: false,

  setSessions: (sessions) => set({ sessions }),
  setActiveSession: (sessionId) => set({ activeSessionId: sessionId }),
  addMessage: (role, content) =>
    set(state => ({
      messages: [...state.messages, { role, content, ts: Date.now() }]
    })),
  setMessages: (messages) => set({ messages }),
  setTyping: (val) => set({ isTyping: val }),

  // ── User Profile ─────────────────────────────────────────────────────
  profile: {},
  setProfile: (data) => set(state => ({ profile: { ...state.profile, ...data } })),

  // ── Tax Results ──────────────────────────────────────────────────────
  taxResults: null,
  recommendations: [],
  profileComplete: false,
  setTaxResults: (results, recs, complete) =>
    set({ taxResults: results, recommendations: recs, profileComplete: complete }),

  // ── Auth State ───────────────────────────────────────────────────────
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),

  login: (user, token) => {
    localStorage.setItem('token', token)
    set({ user, token, isAuthenticated: true })
  },
  setToken: (token) => {
    localStorage.setItem('token', token)
    set({ token })
  },
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  logout: () => {
    localStorage.removeItem('token')
    set({ 
      user: null, 
      token: null, 
      isAuthenticated: false, 
      uiMode: 'landing',
      sessions: [],
      activeSessionId: null,
      messages: []
    })
  },

  // ── Sidebar ──────────────────────────────────────────────────────────
  sidebarTab: 'profile', // 'profile' | 'results'
  setSidebarTab: (tab) => set({ sidebarTab: tab }),
}))

export default useStore
