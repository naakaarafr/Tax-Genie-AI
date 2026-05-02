import React from 'react'
import useStore from '../store/useStore'
import ProgressBar from './ProgressBar'
import TaxSummaryCard from './TaxSummaryCard'
import RecommendationList from './RecommendationList'

export default function ProfileSidebar() {
  const { 
    profile, 
    taxResults, 
    recommendations, 
    sidebarTab, 
    setSidebarTab 
  } = useStore()

  // Calculate completion percentage
  const getCoreFields = () => {
    const fields = ['employment_type', 'gross_salary', 'is_metro']
    if (profile.employment_type === 'salaried') {
      fields.push('basic_salary', 'rent_paid')
    } else if (profile.employment_type === 'business' || profile.employment_type === 'freelancer') {
      fields.push('business_expenses')
    }
    return fields
  }
  
  const coreFields = getCoreFields()
  const completedCount = coreFields.filter(f => profile[f] !== undefined && profile[f] !== null).length
  const completionPct = Math.round((completedCount / coreFields.length) * 100)

  return (
    <aside className="w-84 h-full flex flex-col border-r border-panel-border bg-[#0a0a0a] z-30 shadow-[20px_0_40px_rgba(0,0,0,0.8)]">
      {/* Branding Header */}
      <div className="p-6 border-b border-panel-border bg-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 flex items-center justify-center relative group">
            <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform group-hover:rotate-12 duration-300">
              <path d="M20 5L35 15V25L20 35L5 25V15L20 5Z" stroke="#00ff9c" strokeWidth="2.5" className="shadow-[0_0_20px_rgba(0,255,156,0.5)]"/>
              <path d="M20 12V28M12 20H28" stroke="#00d4ff" strokeWidth="2.5" strokeLinecap="round"/>
              <circle cx="20" cy="20" r="4" fill="#00ff9c" className="animate-pulse"/>
            </svg>
            <div className="absolute inset-0 bg-neon-green/20 blur-xl opacity-0 group-hover:opacity-50 transition-opacity" />
          </div>
          <span className="text-xl font-display font-black tracking-widest text-white uppercase neon-glow-text">TaxGenie</span>
        </div>
        <p className="text-[9px] font-mono text-[#666] uppercase tracking-[0.2em] opacity-80">Tactical_Advisory_Core // V1.0.4</p>
      </div>

      {/* Interactive Tabs */}
      <div className="flex border-b border-panel-border bg-[#0a0a0a]">
        {['profile', 'results'].map(tab => (
          <button
            key={tab}
            onClick={() => setSidebarTab(tab)}
            className={`flex-1 py-5 text-[11px] font-mono uppercase tracking-[0.4em] font-black transition-all relative ripple ${
              sidebarTab === tab
                ? 'text-neon-green bg-neon-green/[0.05]'
                : 'text-[#555] hover:text-[#888] hover:bg-white/[0.02]'
            }`}
          >
            {tab}
            {sidebarTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-neon-green shadow-[0_0_15px_#00ff9c]" />
            )}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {sidebarTab === 'profile' ? (
          <div className="space-y-8">
            <ProgressBar percentage={completionPct} />

            {/* Profile Data Points */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-[1px] bg-neon-green/40" />
                <p className="text-[10px] font-mono text-neon-green/60 uppercase tracking-[0.2em] font-bold">Extracted_Entities</p>
              </div>
              
              {[
                { label: 'Employment', value: profile.employment_type, icon: '💼' },
                { label: 'Gross_Salary', value: profile.gross_salary, format: v => `₹${v.toLocaleString('en-IN')}`, icon: '💰' },
                { label: 'Basic_Salary', value: profile.basic_salary, format: v => `₹${v.toLocaleString('en-IN')}`, icon: '📉' },
                { label: 'Location', value: profile.is_metro !== undefined ? (profile.is_metro ? 'Metro' : 'Non-Metro') : null, icon: '📍' },
                { label: 'Rent_Paid', value: profile.rent_paid, format: v => `₹${v.toLocaleString('en-IN')}`, icon: '🏠' },
                { label: 'Expense_Tracking', value: profile.business_expenses !== undefined ? (profile.business_expenses ? 'Actuals' : 'Presumptive') : null, icon: '⚙️' },
              ].map((field, i) => (
                <div key={i} className="flex justify-between items-center py-4 border-b border-panel-border/20 group hover:bg-white/[0.02] transition-all px-2 rounded-md">
                  <div className="flex items-center gap-4">
                    <span className={`text-sm transition-opacity ${field.value !== null && field.value !== undefined ? 'opacity-80' : 'opacity-20'}`}>{field.icon}</span>
                    <span className="text-[10px] font-mono text-[#888] group-hover:text-neon-green transition-colors uppercase font-black tracking-widest">{field.label}</span>
                  </div>
                  <span className={`text-[12px] font-mono font-black tracking-tighter ${field.value !== null && field.value !== undefined ? 'text-[#ffffff] neon-glow-text' : 'text-[#333]'}`}>
                    {field.value !== null && field.value !== undefined 
                      ? (field.format ? field.format(field.value) : field.value) 
                      : '---'}
                  </span>
                </div>
              ))}
            </div>

            {/* Tactical Status */}
            <div className="mt-12 p-5 rounded-lg border border-panel-border bg-[#111]/40 backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-[2px] h-full bg-orange-500/50 group-hover:bg-orange-500 transition-colors" />
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_12px_#f97316]" />
                <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-widest">System_Status</span>
              </div>
              <p className="text-[11px] font-mono text-[#aaaaaa] leading-relaxed italic group-hover:text-white transition-colors">
                {completionPct < 100 
                  ? "// ERROR: Incomplete profile detected. Awaiting further telemetry data for optimization."
                  : "// SUCCESS: Full tactical profile established. Advisory matrix optimized."}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <TaxSummaryCard taxResults={taxResults} recommendations={recommendations} />
            <RecommendationList recommendations={recommendations} />
          </div>
        )}
      </div>

      {/* Footer Status */}
      <div className="p-5 border-t border-panel-border bg-black/60 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-neon-green animate-ping opacity-50" />
          <span className="text-[9px] font-mono text-[#666] tracking-[0.3em] uppercase font-bold">Link_Active</span>
        </div>
        <div className="flex gap-6">
          <span className="text-[9px] font-mono text-[#444] tracking-widest font-bold">CPU: 12%</span>
          <span className="text-[9px] font-mono text-[#444] tracking-widest font-bold">LAT: 24ms</span>
        </div>
      </div>
    </aside>
  )
}
