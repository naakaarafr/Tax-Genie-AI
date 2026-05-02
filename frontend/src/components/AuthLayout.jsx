import React from 'react'
import BackgroundEffects from './BackgroundEffects'
import FloatingElements from './FloatingElements'

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-[#050505] text-[#e8e8e8] font-sans flex items-center justify-center p-6 relative overflow-hidden">
      <BackgroundEffects />
      <FloatingElements />
      
      <div className="lighting-mesh opacity-40" />

      <div className="w-full max-w-md z-10 animate-fade-in">
        <div className="cyber-panel p-8 rounded-2xl bg-black/60 backdrop-blur-3xl border border-white/5 shadow-[0_20px_80px_rgba(0,0,0,0.8)] relative">
          {/* Decorative Corner Accents */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neon-green/30 rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-neon-green/30 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-neon-green/30 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-neon-green/30 rounded-br-xl" />

          <div className="text-center mb-8">
            <h1 className="text-3xl font-display font-black text-white tracking-tight mb-2">
              {title}
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-neon-green/60">
              {subtitle}
            </p>
          </div>

          {children}
        </div>

        <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/5 bg-white/2 backdrop-blur-sm">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-green shadow-[0_0_8px_#00ff9c] animate-pulse" />
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Secure_Auth_Node: 01</span>
            </div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
