import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import ProfileSidebar from './components/ProfileSidebar'
import ChatSidebar from './components/ChatSidebar'
import ChatWindow from './components/ChatWindow'
import InputBox from './components/InputBox'
import HeroSection from './components/HeroSection'
import BackgroundEffects from './components/BackgroundEffects'
import FloatingElements from './components/FloatingElements'
import { sendMessage } from './services/api'
import { getMe, getProfile as fetchProfile } from './services/auth'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useStore(state => state.isAuthenticated)
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function MainApp() {
  const { 
    uiMode,
    setUiMode,
    messages, 
    addMessage, 
    sessions,
    setSessions,
    activeSessionId, 
    isTyping, 
    setTyping, 
    profile,
    setProfile, 
    setTaxResults, 
    setSidebarTab,
    logout,
    isAuthenticated,
    setUser
  } = useStore()
  
  const [input, setInput] = useState('')
  const hasGreeted = React.useRef(false)

  // Auto-login on refresh
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token')
      if (token && !useStore.getState().user) {
        try {
          const user = await getMe()
          setUser(user)
          
          const profileData = await fetchProfile()
          if (profileData.profile) {
            setProfile(profileData.profile)
          }
        } catch (err) {
          console.error("Auto-login failed:", err)
          logout()
        }
      }
    }
    initializeAuth()
  }, [setUser, setProfile, logout])

  // Initial Greeting
  useEffect(() => {
    if (uiMode === 'chat' && messages.length === 0 && !hasGreeted.current && activeSessionId) {
      hasGreeted.current = true
      setTimeout(() => {
        addMessage('assistant', "SYSTEM INITIALIZED // Welcome to TaxGenie India.\n\nI am your primary tactical advisor for FY 2024-25. To optimize your financial profile, I must first establish your employment status.\n\nAre you currently SALARIED, a FREELANCER, or running a BUSINESS?")
      }, 800)
    }
  }, [uiMode, messages.length, addMessage, activeSessionId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isTyping || !activeSessionId) return

    const userMsg = input.trim()
    addMessage('user', userMsg)
    setInput('')
    setTyping(true)

    try {
      const data = await sendMessage(activeSessionId, userMsg)
      if (data.profile) setProfile(data.profile)
      if (data.complete) {
        setTaxResults(data.results, data.recommendations, true)
        setSidebarTab('results')
      }
      
      // Update session title if it was auto-generated or changed
      if (data.session_title) {
        setSessions(sessions.map(s => 
          s.id === activeSessionId ? { ...s, title: data.session_title } : s
        ))
      }

      addMessage('assistant', data.response)
    } catch (error) {
      console.error("Chat Error:", error)
      addMessage('assistant', "CORE_ERROR: Connection failed after multiple retries. The backend matrix appears unreachable.")
    } finally {
      setTyping(false)
    }
  }

  const handleStart = () => {
    setUiMode('chat')
    setTimeout(() => {
      const inputEl = document.querySelector('input')
      if (inputEl) {
        inputEl.focus()
      }
    }, 100)
  }

  return (
    <div className="flex h-screen bg-[#050505] text-[#e8e8e8] font-sans overflow-hidden select-none relative">
      <BackgroundEffects />
      <FloatingElements />
      
      {/* LEFT: Chat History */}
      <ChatSidebar />

      {/* CENTER: Chat Interface */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="lighting-mesh" />

        <header className="h-14 border-b border-panel-border flex items-center justify-between px-6 bg-black/40 backdrop-blur-xl z-20">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-neon-green shadow-[0_0_8px_#00ff9c] animate-pulse" />
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-neon-green font-bold">Terminal_V1.0</span>
            </div>
            <div className="h-4 w-[1px] bg-panel-border" />
            <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">Active_Stream: {activeSessionId ? activeSessionId.slice(0, 8) : 'NONE'}</span>
          </div>
          
          <div className="flex items-center gap-6">
             <span className="text-[9px] font-mono text-neon-green/40 uppercase tracking-tighter hidden lg:block">Region: IN_ZONE_01</span>
             <button 
                onClick={logout}
                className="px-3 py-1 border border-red-500/20 rounded text-[8px] font-mono text-red-500/60 bg-red-500/5 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/40 transition-all uppercase tracking-widest cursor-pointer"
             >
               TERMINATE_SESSION
             </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-start p-6 relative z-10 overflow-hidden">
          {uiMode === 'landing' ? (
            <div className="w-full max-w-4xl h-full flex flex-col overflow-y-auto px-8 py-10 cyber-panel rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/5 custom-scrollbar bg-black/40 backdrop-blur-2xl relative animate-fade-in">
               <HeroSection onStart={handleStart} />
            </div>
          ) : (
            <ChatWindow messages={messages} isTyping={isTyping} />
          )}
        </div>

        <div className="w-full flex justify-center pb-8 px-6 relative z-10">
          <div className="w-full max-w-4xl">
            <InputBox 
              input={input} 
              setInput={setInput} 
              handleSubmit={handleSubmit} 
              isTyping={isTyping} 
              disabled={!activeSessionId}
            />
          </div>
        </div>
      </main>

      {/* RIGHT: Tax Profile & Results */}
      <ProfileSidebar />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <MainApp />
            </ProtectedRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
