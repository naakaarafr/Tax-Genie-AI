import React, { useMemo } from 'react'

export default function BackgroundEffects() {
  // Generate random positions for blinking dots
  const dots = useMemo(() => {
    return Array.from({ length: 25 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      size: `${Math.random() * 1.5 + 0.5}px`
    }))
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* SaaS Style Gradient Mesh */}
      <div className="absolute inset-0 bg-dark-bg" />
      
      {/* Professional Lighting System: Radial Glow Spots */}
      <div className="absolute top-[10%] left-[5%] w-[60%] h-[60%] bg-neon-green/[0.07] blur-[140px] rounded-full animate-pulse" />
      <div className="absolute bottom-[5%] right-[5%] w-[50%] h-[50%] bg-cyan-tint/[0.05] blur-[140px] rounded-full animate-pulse" style={{ animationDelay: '3s' }} />
      <div className="absolute top-[40%] right-[15%] w-[35%] h-[35%] bg-neon-green/[0.04] blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '5s' }} />

      {/* Layer 1: Moving Grid */}
      <div 
        className="absolute inset-0 opacity-[0.04] animate-grid-move"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0,255,156,0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,255,156,0.08) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px'
        }}
      />

      {/* Layer 2: Subtle Scanlines */}
      <div className="absolute inset-0 opacity-[0.015] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />

      {/* Layer 3: Terminal Flicker Overlay */}
      <div className="absolute inset-0 bg-white animate-flicker pointer-events-none opacity-[0.005]" />

      {/* Layer 4: Random Blinking Data Dots */}
      {dots.map(dot => (
        <div
          key={dot.id}
          className="absolute rounded-full bg-neon-green animate-dot-blink"
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
            boxShadow: '0 0 6px #00ff9c'
          }}
        />
      ))}

      {/* Layer 5: High-End Noise Grain */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
      
      {/* Light Bleed Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
    </div>
  )
}
