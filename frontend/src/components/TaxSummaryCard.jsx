import React from 'react'

export default function TaxSummaryCard({ taxResults, recommendations }) {
  if (!taxResults) return null

  const { old_regime_tax, new_regime_tax, recommended_regime, savings } = taxResults

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Recommended Regime Header */}
      <div className="relative group overflow-hidden rounded-xl border border-neon-green/40 bg-neon-green/[0.08] p-6 backdrop-blur-2xl transition-all hover:border-neon-green/80 shadow-[0_20px_40px_rgba(0,0,0,0.6),0_0_20px_rgba(0,255,156,0.1)]">
        <div className="absolute top-0 right-0 p-4 opacity-40 group-hover:opacity-100 transition-opacity">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00ff9c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </div>
        
        <p className="text-[10px] font-mono text-neon-green uppercase tracking-[0.4em] mb-3 font-black">Optimization_Target</p>
        <h3 className="text-3xl font-mono font-black text-white tracking-tighter leading-none mb-6">
          <span className="text-neon-green neon-glow-text">{recommended_regime}</span>
        </h3>
        
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-mono text-[#888] uppercase tracking-[0.2em] font-bold">Projected_System_Savings</span>
          <span className="text-3xl font-mono font-black text-white shadow-neon tracking-tighter">₹{savings.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Comparison Grid with Separator */}
      <div className="relative py-2">
        <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-panel-border z-0" />
        <div className="relative z-10 flex justify-center">
          <span className="bg-[#070707] px-3 text-[9px] font-mono text-[#333] uppercase tracking-[0.4em]">VS</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-black/60 border border-panel-border rounded-xl p-5 backdrop-blur-xl flex flex-col gap-1.5 hover:border-white/10 transition-all group">
          <span className="text-[9px] font-mono text-[#888] group-hover:text-white transition-colors uppercase font-black tracking-widest">Old_Regime</span>
          <span className="text-base font-mono font-black text-white neon-glow-text">₹{old_regime_tax.toLocaleString('en-IN')}</span>
        </div>
        <div className="bg-black/60 border border-panel-border rounded-xl p-5 backdrop-blur-xl flex flex-col gap-1.5 hover:border-white/10 transition-all group">
          <span className="text-[9px] font-mono text-[#888] group-hover:text-white transition-colors uppercase font-black tracking-widest">New_Regime</span>
          <span className="text-base font-mono font-black text-white neon-glow-text">₹{new_regime_tax.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Deductions Breakdown with Badges */}
      {taxResults.deductions_used && Object.keys(taxResults.deductions_used).length > 0 && (
        <div className="mt-8 border-t border-panel-border pt-5">
          <div className="flex items-center gap-2 mb-4">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="8" y1="12" x2="16" y2="12" />
              <line x1="12" y1="8" x2="12" y2="16" />
            </svg>
            <p className="text-[10px] font-mono text-[#555] uppercase tracking-widest font-bold">Deductions_Audit</p>
          </div>
          
          <div className="space-y-3">
            {Object.entries(taxResults.deductions_used).map(([section, amount]) => (
              amount > 0 && (
                <div key={section} className="flex justify-between items-center group">
                  <div className="flex items-center gap-3">
                    <div className="px-2 py-0.5 rounded-sm bg-[#1a1a1a] border border-[#2a2a2a] text-[9px] font-mono text-[#888] group-hover:text-neon-green group-hover:border-neon-green/30 transition-all uppercase">
                      {section}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#e8e8e8] group-hover:neon-glow-text transition-all">
                    ₹{amount.toLocaleString('en-IN')}
                  </span>
                </div>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
