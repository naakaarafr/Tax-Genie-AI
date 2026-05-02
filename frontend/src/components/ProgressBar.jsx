import React from 'react'

export default function ProgressBar({ percentage }) {
  return (
    <div className="w-full mb-6">
      <div className="flex justify-between items-end mb-2">
        <span className="text-[10px] font-mono text-[#444] uppercase tracking-widest font-bold">Profile_Completion</span>
        <span className="text-[10px] font-mono text-neon-green font-bold neon-glow-text">{percentage}%</span>
      </div>
      
      <div className="h-[3px] w-full bg-[#111] rounded-full overflow-hidden border border-[#1a1a1a]">
        <div 
          className="h-full bg-neon-green transition-all duration-1000 ease-out relative"
          style={{ 
            width: `${percentage}%`,
            boxShadow: '0 0 10px rgba(0, 255, 156, 0.8), 0 0 20px rgba(0, 255, 156, 0.4)'
          }}
        >
          {/* Animated "loading" glare */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-20 animate-[move-glare_2s_infinite]" />
        </div>
      </div>

      <style jsx>{`
        @keyframes move-glare {
          0% { left: -100px; }
          100% { left: 100%; }
        }
      `}</style>
    </div>
  )
}
