import React from 'react'

export default function InputBox({ input, setInput, handleSubmit, isTyping, disabled }) {
  const isInputDisabled = isTyping || disabled;
  return (
    <div className="p-6 border-t border-panel-border bg-[#0a0a0a]/80 backdrop-blur-md">
      <form 
        onSubmit={handleSubmit}
        className="max-w-4xl mx-auto relative group glow-on-focus rounded-lg transition-all duration-300"
      >
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <span className="text-neon-green/40 font-mono text-xs group-focus-within:text-neon-green/70 transition-colors">{'>'}</span>
        </div>
        
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={disabled ? "Select or create a chat session to begin..." : isTyping ? "TaxGenie is processing..." : "Command the Genie: Ask about HRA, 80C, or illegal tax tactics..."}
          className={`w-full bg-[#0d0d0d] border border-panel-border rounded-lg pl-10 pr-24 py-4 text-sm font-mono focus:outline-none transition-all text-[#e8e8e8] placeholder:text-[#333] shadow-inner ${
            isInputDisabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          disabled={isInputDisabled}
        />
        
        <div className="absolute right-2 top-2 bottom-2 flex items-center gap-2">
          {input.length > 0 && (
            <button
              type="button"
              onClick={() => setInput('')}
              className="text-[#333] hover:text-[#555] transition-colors text-[10px] font-mono uppercase px-2 hover:scale-110 active:scale-90"
            >
              Clear
            </button>
          )}
          <button 
            type="submit"
            disabled={isInputDisabled || !input.trim()}
            className="h-full px-5 bg-neon-green/10 text-neon-green text-[10px] font-mono uppercase tracking-[0.2em] font-bold rounded-md border border-neon-green/20 hover:bg-neon-green/20 hover:border-neon-green/40 active:scale-95 transition-all disabled:opacity-20 disabled:cursor-not-allowed neon-glow ripple"
          >
            Execute
          </button>
        </div>
      </form>
      
      <div className="max-w-4xl mx-auto mt-3 flex justify-between items-center px-2">
        <div className="flex gap-4">
          <span className="text-[8px] font-mono text-[#2a2a2a] uppercase tracking-widest">
            Protocol: SECURE_CORE_V1
          </span>
          <span className="text-[8px] font-mono text-[#2a2a2a] uppercase tracking-widest">
            Encryption: AES-256-GCM
          </span>
        </div>
        <span className="text-[8px] font-mono text-neon-green/30 uppercase tracking-widest animate-pulse">
          System: Online
        </span>
      </div>
    </div>
  )
}
