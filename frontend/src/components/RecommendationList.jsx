import React from 'react'
import RecommendationCard from './RecommendationCard'

export default function RecommendationList({ recommendations }) {
  if (!recommendations || recommendations.length === 0) return null

  return (
    <div className="mt-6 animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 bg-neon-green rounded-full shadow-[0_0_8px_#00ff9c] animate-pulse" />
        <h3 className="text-[10px] font-mono text-[#888] uppercase tracking-[0.2em]">Tactical Recommendations</h3>
      </div>
      
      <div className="space-y-4 relative">
        {/* Subtle connecting line behind cards */}
        <div className="absolute left-[11px] top-4 bottom-4 w-[1px] bg-gradient-to-b from-neon-green/20 via-[#1a1a1a] to-transparent z-0" />
        
        {recommendations.map((rec, index) => (
          <div 
            key={index} 
            className="relative z-10"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <RecommendationCard rec={rec} />
          </div>
        ))}
      </div>
    </div>
  )
}
