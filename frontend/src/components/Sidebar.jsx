import useStore from '../store/useStore'

export default function Sidebar() {
  const { profile, taxResults, recommendations, profileComplete, sidebarTab, setSidebarTab } = useStore()

  const profileFields = [
    { key: 'employment_type', label: 'Employment' },
    { key: 'gross_salary', label: 'Gross Income', format: (v) => `₹${Number(v).toLocaleString('en-IN')}` },
    { key: 'basic_salary', label: 'Basic Salary', format: (v) => `₹${Number(v).toLocaleString('en-IN')}` },
    { key: 'is_metro', label: 'Metro City', format: (v) => v ? 'Yes' : 'No' },
    { key: 'rent_paid', label: 'Rent Paid', format: (v) => `₹${Number(v).toLocaleString('en-IN')}` },
  ]

  const completedFields = profileFields.filter(f => profile[f.key] !== undefined && profile[f.key] !== null)
  const completionPct = Math.round((completedFields.length / profileFields.length) * 100)

  return (
    <aside className="w-72 h-full flex flex-col border-r border-[#1a1a1a] bg-[#0d0d0d]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-[#00ff9c] neon-glow" />
          <span className="text-[#00ff9c] text-xs font-mono tracking-widest uppercase">TaxGenie</span>
        </div>
        <p className="text-[#555] text-xs font-mono">FY 2024-25 • AY 2025-26</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1a1a1a]">
        {['profile', 'results'].map(tab => (
          <button
            key={tab}
            onClick={() => setSidebarTab(tab)}
            className={`flex-1 py-2.5 text-xs font-mono uppercase tracking-widest transition-all ${
              sidebarTab === tab
                ? 'text-[#00ff9c] border-b-2 border-[#00ff9c]'
                : 'text-[#444] hover:text-[#666]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {sidebarTab === 'profile' && (
          <div className="space-y-3">
            {/* Progress */}
            <div className="mb-4">
              <div className="flex justify-between mb-1.5">
                <span className="text-[#555] text-xs font-mono">Profile Completion</span>
                <span className="text-[#00ff9c] text-xs font-mono">{completionPct}%</span>
              </div>
              <div className="h-0.5 w-full bg-[#1a1a1a] rounded-full">
                <div
                  className="h-0.5 bg-[#00ff9c] rounded-full transition-all duration-700"
                  style={{ width: `${completionPct}%`, boxShadow: '0 0 6px rgba(0,255,156,0.5)' }}
                />
              </div>
            </div>

            {/* Profile fields */}
            {profileFields.map(({ key, label, format }) => {
              const val = profile[key]
              const hasVal = val !== undefined && val !== null
              return (
                <div key={key} className="flex justify-between items-center py-2 border-b border-[#151515]">
                  <span className="text-[#555] text-xs font-mono">{label}</span>
                  <span className={`text-xs font-mono ${hasVal ? 'text-[#e8e8e8]' : 'text-[#2a2a2a]'}`}>
                    {hasVal ? (format ? format(val) : String(val)) : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {sidebarTab === 'results' && taxResults && (
          <div className="space-y-4">
            {/* Regime comparison */}
            <div className="neon-border rounded p-3">
              <p className="text-[#555] text-xs font-mono mb-2">RECOMMENDED</p>
              <p className="text-[#00ff9c] text-lg font-mono neon-glow-text">{taxResults.recommended_regime}</p>
            </div>

            {[
              { label: 'Old Regime Tax', value: taxResults.old_regime_tax, color: '#e8e8e8' },
              { label: 'New Regime Tax', value: taxResults.new_regime_tax, color: '#e8e8e8' },
              { label: 'You Save', value: taxResults.savings, color: '#00ff9c' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-[#151515]">
                <span className="text-[#555] text-xs font-mono">{label}</span>
                <span className="text-xs font-mono" style={{ color }}>
                  ₹{Number(value).toLocaleString('en-IN')}
                </span>
              </div>
            ))}

            {/* Recommendations */}
            {recommendations?.length > 0 && (
              <div className="mt-4">
                <p className="text-[#555] text-xs font-mono mb-2 tracking-widest">TOP SAVINGS</p>
                {recommendations.slice(0, 3).map((rec, i) => (
                  <div key={i} className="mb-2 p-2.5 bg-[#111] rounded border border-[#1a1a1a]">
                    <div className="flex justify-between mb-1">
                      <span className="text-[#00ff9c] text-[10px] font-mono">{rec.section}</span>
                      <span className="text-[#00ff9c] text-[10px] font-mono">
                        ₹{Number(rec.saving_amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[#888] text-[10px] font-mono leading-relaxed">{rec.title}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {sidebarTab === 'results' && !taxResults && (
          <div className="flex flex-col items-center justify-center h-32 text-center">
            <p className="text-[#2a2a2a] text-xs font-mono">Complete your profile</p>
            <p className="text-[#2a2a2a] text-xs font-mono">to see tax results</p>
          </div>
        )}
      </div>
    </aside>
  )
}
