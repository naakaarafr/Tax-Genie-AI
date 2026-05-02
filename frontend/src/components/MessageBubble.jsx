import React from 'react'

export default function MessageBubble({ role, content }) {
  const isUser = role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end message-in-user' : 'justify-start message-in'} mb-10 group relative`}>
      {/* Dynamic Ambient Glow */}
      <div className={`absolute inset-0 -z-10 blur-2xl opacity-20 transition-opacity group-hover:opacity-30 ${isUser ? 'bg-cyan-tint/40' : 'bg-neon-green/40'}`} />
      
      {!isUser && (
        <div className="w-12 h-12 rounded-2xl bg-black border border-neon-green/40 flex items-center justify-center mr-4 mt-1 shrink-0 transition-all group-hover:border-neon-green shadow-[0_0_20px_rgba(0,255,156,0.2)] relative z-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-neon-green/10 to-transparent" />
          <span className="text-neon-green text-[11px] font-mono font-black neon-glow-text relative z-10">AI</span>
          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-neon-green rounded-full animate-pulse shadow-[0_0_10px_#00ff9c]" />
        </div>
      )}
      
      <div
        className={`max-w-[85%] px-8 py-6 text-[14.5px] font-mono leading-relaxed transition-all duration-500 relative z-10 shadow-2xl backdrop-blur-xl ${
          isUser
            ? 'bg-black/80 border-r-4 border-r-cyan-tint border-y border-l border-white/10 text-white ml-auto rounded-2xl rounded-tr-none hover:border-white/20'
            : 'bg-[#050805]/90 border-l-4 border-l-neon-green border-y border-r border-neon-green/20 text-[#e0e0e0] rounded-2xl rounded-tl-none ai-bubble-pulse'
        }`}
      >
        <div className="whitespace-pre-wrap">
          {content}
        </div>
        
        {/* Technical Metadata (Subtle) */}
        <div className={`mt-3 pt-3 border-t border-white/5 flex items-center gap-3 opacity-0 group-hover:opacity-40 transition-opacity`}>
          <span className="text-[9px] uppercase tracking-widest">{isUser ? 'Packet_Source: USR_01' : 'Core_Response: ADVISOR_AI'}</span>
          <div className="w-1 h-1 rounded-full bg-white/20" />
          <span className="text-[9px]">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      {isUser && (
        <div className="w-12 h-12 rounded-2xl bg-black border border-white/10 flex items-center justify-center ml-4 mt-1 shrink-0 transition-all group-hover:border-cyan-tint/50 shadow-2xl relative z-10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
          <span className="text-[#666] group-hover:text-cyan-tint transition-colors text-[11px] font-mono font-black relative z-10 uppercase">usr</span>
          <div className="absolute inset-0 bg-cyan-tint/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )}
    </div>
  )
}
