import React, { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'

export default function ChatWindow({ messages, isTyping }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [messages, isTyping])

  return (
    <div 
      ref={scrollRef}
      className="w-full max-w-4xl h-full flex flex-col overflow-y-auto px-8 py-10 cyber-panel rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/5 custom-scrollbar bg-black/40 backdrop-blur-2xl relative"
    >
      {/* Internal Subtle Glow */}
      <div className="absolute top-0 left-1/4 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-neon-green/20 to-transparent pointer-events-none" />

      <div className="flex flex-col min-h-full">
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} role={msg.role} content={msg.content} />
        ))}
        
        {isTyping && (
          <div className="flex justify-start mb-10 message-in">
            <div className="w-10 h-10 rounded-xl bg-[#0d1a10] border border-neon-green/30 flex items-center justify-center mr-4 mt-1 shrink-0 animate-pulse">
              <span className="text-neon-green text-[10px] font-mono">...</span>
            </div>
            <div className="bg-[#0d1a10]/40 border border-neon-green/10 px-6 py-4 rounded-2xl rounded-tl-none text-[13px] font-mono text-neon-green/50 cursor-blink italic backdrop-blur-md">
              Analyzing legislative tax matrices...
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
