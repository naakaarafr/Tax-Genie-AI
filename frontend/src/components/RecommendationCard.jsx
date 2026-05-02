import React from 'react'

export default function RecommendationCard({ rec }) {
  const { title, section, saving_amount, action, priority } = rec

  // Determine glow intensity based on priority
  const glowClass = 
    priority === 'High' ? 'shadow-[0_0_20px_rgba(0,255,156,0.15)] border-neon-green/40 hover:shadow-[0_0_30px_rgba(0,255,156,0.3)]' :
    priority === 'Medium' ? 'shadow-[0_0_12px_rgba(0,255,156,0.1)] border-neon-green/25 hover:shadow-[0_0_20px_rgba(0,255,156,0.2)]' :
    'border-panel-border/40 hover:border-neon-green/20 hover:shadow-[0_0_15px_rgba(0,255,156,0.1)]'

  const indicatorClass = 
    priority === 'High' ? 'bg-neon-green shadow-[0_0_10px_#00ff9c]' :
    priority === 'Medium' ? 'bg-neon-green/60 shadow-[0_0_6px_#00ff9c]' :
    'bg-neon-green/20'

  return (
    <div className={`relative p-6 rounded-2xl border bg-black/40 backdrop-blur-xl transition-all duration-500 group cursor-default overflow-hidden ${glowClass}`}>
      {/* Dynamic Background Pulse */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-neon-green/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      {/* Priority Indicator Dot */}
      <div className={`absolute top-5 right-5 w-2 h-2 rounded-full ${indicatorClass}`} />

      {/* Header Section */}
      <div className="flex justify-between items-start mb-3 pr-6">
        <div>
          <span className="inline-block px-2.5 py-1 mb-3 rounded-md bg-neon-green/10 border border-neon-green/20 text-[9px] font-mono text-neon-green uppercase tracking-[0.2em] font-black">
            {section}
          </span>
          <h4 className="text-sm font-mono font-black text-white tracking-tight group-hover:text-neon-green transition-colors">{title}</h4>
        </div>
      </div>

      {/* Savings Highlight */}
      <div className="my-4">
        <span className="text-[10px] font-mono text-[#666] uppercase tracking-[0.2em] block mb-1 font-bold">Potential_Savings</span>
        <span className="text-xl font-mono text-white font-black neon-glow-text group-hover:text-neon-green transition-all duration-300">
          ₹{Number(saving_amount).toLocaleString('en-IN')}
        </span>
      </div>

      {/* Action Description */}
      <p className="text-[11px] font-mono text-[#888] leading-relaxed border-t border-white/5 pt-4 group-hover:text-[#ccc] transition-colors duration-300">
        {action}
      </p>
    </div>
  )
}
