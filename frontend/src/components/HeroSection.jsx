import React from 'react'

export default function HeroSection({ onStart }) {
  return (
    <div className="flex flex-col items-center text-center py-16 md:py-24 px-4 animate-fade-in relative overflow-hidden h-full justify-center">
      {/* Decorative Floating Dots */}
      <div className="absolute top-10 left-10 w-2 h-2 bg-neon-green/40 rounded-full animate-dot-blink" />
      <div className="absolute bottom-20 right-10 w-1 h-1 bg-cyan-tint/40 rounded-full animate-dot-blink" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-20 w-1.5 h-1.5 bg-neon-green/20 rounded-full animate-dot-blink" style={{ animationDelay: '2s' }} />

      <div className="z-10 max-w-3xl">
        <div className="inline-block px-4 py-1.5 border border-neon-green/30 rounded-full bg-neon-green/5 mb-8 animate-float">
          <span className="text-[10px] font-mono text-neon-green uppercase tracking-[0.3em] font-black">Agentic_Intelligence_Loaded</span>
        </div>

        <h1 className="text-6xl md:text-8xl font-display font-black mb-10 leading-[0.9] tracking-tighter text-white">
          Optimize Your Taxes <br />
          <span className="text-gradient">Like a System</span>
        </h1>
        
        <p className="text-lg md:text-xl text-[#aaa] font-mono mb-12 max-w-xl mx-auto leading-relaxed">
          AI-powered tax intelligence for India. <br />
          <span className="text-neon-green/60 font-bold">// Deterministic calculations. Agentic advice.</span>
        </p>

        <div className="flex flex-col items-center gap-10">
          <button 
            onClick={onStart}
            className="group relative px-12 py-5 bg-neon-green text-black font-mono font-black uppercase tracking-[0.2em] text-sm rounded-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(0,255,156,0.4)] hover:shadow-[0_0_60px_rgba(0,255,156,0.6)] ripple overflow-hidden"
          >
            <span className="relative z-10">Start Optimization</span>
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          {/* Floating Code Card */}
          <div className="w-full max-w-md cyber-panel p-1 rounded-2xl shadow-2xl rotate-2 hover:rotate-0 transition-all duration-700 hover:scale-105">
            <div className="bg-black/80 rounded-xl p-6 font-mono text-[12px] text-left overflow-hidden relative border border-white/5">
              {/* Mock Window Controls */}
              <div className="flex gap-2 mb-4 opacity-50">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>

              <div className="space-y-1.5">
                <p className="text-cyan-tint"><span className="text-neon-green">function</span> <span className="text-white">optimizeTaxProfile</span>(user) {'{'}</p>
                <p className="pl-5 text-[#666]">const results = genie.analyze(user.income);</p>
                <p className="pl-5 text-[#666]">if (results.savings {'<'} threshold) {'{'}</p>
                <p className="pl-10 text-neon-green">return searchForLoopholes(user.deductions);</p>
                <p className="pl-5 text-[#666]">{'}'}</p>
                <p className="pl-5 text-white">return results.optimize();</p>
                <p className="text-cyan-tint">{'}'}</p>
              </div>

              {/* Glowing pulse on the card */}
              <div className="absolute inset-0 bg-gradient-to-tr from-neon-green/5 to-transparent pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
