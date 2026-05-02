import React, { useState, useEffect } from 'react'
import useStore from '../store/useStore'
import { getSessions, createSession, deleteSession, renameSession, getSessionMessages } from '../services/api'

const ChatSidebar = () => {
  const { 
    sessions, 
    setSessions, 
    activeSessionId, 
    setActiveSession, 
    setMessages,
    setUiMode,
    isAuthenticated
  } = useStore()
  
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      fetchSessions()
    }
  }, [isAuthenticated])

  const fetchSessions = async () => {
    try {
      const data = await getSessions()
      setSessions(data)
      if (data.length > 0 && !activeSessionId) {
        // Option: Select first session on load
        // handleSelectSession(data[0].id)
      }
    } catch (err) {
      console.error("Failed to fetch sessions:", err)
    }
  }

  const handleNewChat = async () => {
    setLoading(true)
    try {
      const newSession = await createSession()
      setSessions([newSession, ...sessions])
      handleSelectSession(newSession.id)
      setUiMode('chat')
    } catch (err) {
      console.error("Failed to create session:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectSession = async (id) => {
    setActiveSession(id)
    setUiMode('chat')
    try {
      const history = await getSessionMessages(id)
      setMessages(history)
    } catch (err) {
      console.error("Failed to fetch history:", err)
    }
  }

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!window.confirm("TERMINATE_SESSION: This will permanently purge all tactical logs. Continue?")) return
    
    try {
      await deleteSession(id)
      setSessions(sessions.filter(s => s.id !== id))
      if (activeSessionId === id) {
        setActiveSession(null)
        setMessages([])
        setUiMode('landing')
      }
    } catch (err) {
      console.error("Failed to delete session:", err)
    }
  }

  const startRename = (e, session) => {
    e.stopPropagation()
    setEditingId(session.id)
    setEditTitle(session.title)
  }

  const handleRename = async (e) => {
    e.preventDefault()
    if (!editTitle.trim()) return
    
    try {
      const updated = await renameSession(editingId, editTitle)
      setSessions(sessions.map(s => s.id === editingId ? updated : s))
      setEditingId(null)
    } catch (err) {
      console.error("Failed to rename:", err)
    }
  }

  return (
    <aside className="w-64 h-full flex flex-col border-r border-panel-border bg-[#050505] z-40 relative">
      {/* Action Header */}
      <div className="p-4 border-b border-panel-border">
        <button
          onClick={handleNewChat}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-neon-green/30 bg-neon-green/5 text-neon-green text-[10px] font-mono font-black uppercase tracking-[0.2em] hover:bg-neon-green/10 hover:border-neon-green transition-all group"
        >
          <span className="text-lg">+</span>
          {loading ? 'INITIALIZING...' : 'NEW_INTEL_STREAM'}
        </button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
        <div className="flex items-center gap-2 mb-4 px-2">
          <div className="w-2 h-[1px] bg-white/20" />
          <p className="text-[9px] font-mono text-white/40 uppercase tracking-[0.3em]">Historical_Logs</p>
        </div>

        {sessions.length === 0 && !loading && (
          <div className="text-center py-10 opacity-20">
            <p className="text-[10px] font-mono uppercase tracking-widest">No logs found</p>
          </div>
        )}

        {sessions.map((session) => (
          <div
            key={session.id}
            onClick={() => handleSelectSession(session.id)}
            className={`group relative flex flex-col p-3 rounded-xl border transition-all cursor-pointer ${
              activeSessionId === session.id
                ? 'bg-neon-green/10 border-neon-green/40 shadow-[0_0_15px_rgba(0,255,156,0.1)]'
                : 'bg-white/2 border-transparent hover:bg-white/5 hover:border-white/10'
            }`}
          >
            {activeSessionId === session.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-2/3 bg-neon-green rounded-r-full shadow-[0_0_10px_#00ff9c]" />
            )}

            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 overflow-hidden">
                {editingId === session.id ? (
                  <form onSubmit={handleRename} onClick={e => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                      onBlur={() => setEditingId(null)}
                      className="w-full bg-black/40 border border-neon-green/40 rounded px-2 py-1 text-[11px] font-mono text-white focus:outline-none"
                    />
                  </form>
                ) : (
                  <h3 className={`text-[11px] font-mono font-bold truncate ${activeSessionId === session.id ? 'text-white' : 'text-white/60 group-hover:text-white/80'}`}>
                    {session.title || "UNDEFINED_STREAM"}
                  </h3>
                )}
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => startRename(e, session)}
                  className="p-1 hover:text-neon-green text-white/30 transition-colors"
                >
                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button 
                  onClick={(e) => handleDelete(e, session.id)}
                  className="p-1 hover:text-red-500 text-white/30 transition-colors"
                >
                   <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
              </div>
            </div>

            <span className="text-[8px] font-mono text-white/20 mt-1 uppercase tracking-tighter">
              {new Date(session.created_at).toLocaleDateString()} // {session.id.slice(0, 4)}
            </span>
          </div>
        ))}
      </div>

      {/* Bottom Status */}
      <div className="p-4 border-t border-panel-border bg-black/40">
          <div className="flex items-center gap-2 opacity-40">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
             <span className="text-[9px] font-mono text-white tracking-widest uppercase">Archive_Sync: ON</span>
          </div>
      </div>
    </aside>
  )
}

export default ChatSidebar
