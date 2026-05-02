export default function Message({ role, content }) {
  const isUser = role === 'user'

  return (
    <div className={`flex fade-up ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      {!isUser && (
        <div className="w-6 h-6 rounded-full bg-[#0d1a10] neon-border flex items-center justify-center mr-2.5 mt-0.5 shrink-0">
          <span className="text-[#00ff9c] text-[9px] font-mono">AI</span>
        </div>
      )}
      <div
        className={`max-w-[75%] px-4 py-3 rounded text-sm font-mono leading-relaxed ${
          isUser
            ? 'bg-[#0d1a10] neon-border text-[#e8e8e8] ml-auto'
            : 'bg-[#111] border border-[#1a1a1a] text-[#ccc]'
        }`}
        style={isUser ? { boxShadow: '0 0 12px rgba(0,255,156,0.08)' } : {}}
      >
        {/* Render line breaks */}
        {content.split('\n').map((line, i) => (
          <span key={i}>
            {line}
            {i < content.split('\n').length - 1 && <br />}
          </span>
        ))}
      </div>
    </div>
  )
}
