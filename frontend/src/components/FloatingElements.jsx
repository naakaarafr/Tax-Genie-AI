import React from 'react'

export default function FloatingElements() {
  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Floating Suggestion Card */}
      <div 
        className="absolute top-[20%] right-[5%] w-48 cyber-panel p-4 rounded-xl animate-float opacity-40 hover:opacity-100 transition-opacity duration-500 shadow-2xl hidden xl:block"
        style={{ animationDelay: '1s' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-neon-green" />
          <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">Optimization_Tip</span>
        </div>
        <p className="text-[10px] font-mono text-[#888] leading-relaxed">
          "Utilize 80CCD(1B) for an additional ₹50,000 deduction beyond 80C limits."
        </p>
      </div>

      {/* Floating Stat Box */}
      <div 
        className="absolute bottom-[25%] left-[22%] w-40 cyber-panel p-4 rounded-xl animate-float opacity-30 hover:opacity-100 transition-opacity duration-500 shadow-2xl hidden lg:block"
        style={{ animationDelay: '3.5s' }}
      >
        <div className="flex flex-col gap-1">
          <span className="text-[8px] font-mono text-[#444] uppercase tracking-widest">Avg_System_Savings</span>
          <span className="text-xl font-mono font-bold text-white tracking-tighter">₹74,200</span>
          <div className="h-[1px] w-full bg-neon-green/10 mt-1" />
          <span className="text-[7px] font-mono text-neon-green/40 uppercase">Global_Optimization_Live</span>
        </div>
      </div>

      {/* Floating Mini Graph / Status */}
      <div 
        className="absolute top-[15%] left-[25%] p-3 cyber-panel rounded-lg animate-float opacity-20 hidden 2xl:block"
        style={{ animationDelay: '2s' }}
      >
        <div className="flex gap-1 items-end h-8">
          {[40, 70, 45, 90, 65, 80].map((h, i) => (
            <div 
              key={i} 
              className="w-1 bg-neon-green/40 rounded-t-sm" 
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
        <span className="text-[7px] font-mono text-[#333] block mt-1 uppercase tracking-widest">Realtime_Load</span>
      </div>
    </div>
  )
}
