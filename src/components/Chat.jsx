import { useState, useEffect, useRef } from 'react'

export default function Chat({ persona }) {
  const [mode, setMode] = useState('mirror')
  const [messages, setMessages] = useState([
    { role: 'doppel', content: persona.openingMessage, mode: 'mirror' }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const getSystemPrompt = () => {
    switch (mode) {
      case 'shadow': return persona.shadowPrompt
      case 'ideal': return persona.idealPrompt
      default: return persona.mirrorPrompt
    }
  }

  const getBackgroundColor = () => {
    switch (mode) {
      case 'shadow': return 'bg-shadow-tint'
      case 'ideal': return 'bg-ideal-tint'
      default: return 'bg-warm-card'
    }
  }

  const handleSend = async () => {
    if (!input.trim() || isTyping) return

    const userMessage = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemPrompt: getSystemPrompt(),
          history: messages,
          userMessage: input
        })
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Chat API Error:', response.status, errorText)
        throw new Error(`API returned ${response.status}`)
      }

      const data = await response.json()
      setMessages(prev => [...prev, { role: 'doppel', content: data.reply, mode }])
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => [...prev, { 
        role: 'doppel', 
        content: 'Something went wrong. Please try again.', 
        mode 
      }])
    } finally {
      setIsTyping(false)
    }
  }

  const handleModeChange = (newMode) => {
    if (newMode === mode) return
    setMode(newMode)
    setMessages(prev => [...prev, { 
      role: 'system', 
      content: `— you are now speaking to your ${newMode.charAt(0).toUpperCase() + newMode.slice(1)} —` 
    }])
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="border-b border-warm-border px-6 py-4">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h1 className="font-serif text-2xl text-warm-white">{persona.doppelName}</h1>
            <p className="text-warm-muted text-xs">your other self</p>
          </div>
          <div className="flex gap-3 text-sm font-sans">
            {['mirror', 'shadow', 'ideal'].map((m) => (
              <button
                key={m}
                onClick={() => handleModeChange(m)}
                className={`capitalize ${mode === m ? 'text-warm-gold' : 'text-warm-muted hover:text-warm-white'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <p className="text-warm-muted text-xs">
          {persona.traits.join(' · ')}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
        {messages.map((msg, index) => (
          <div key={index}>
            {msg.role === 'system' ? (
              <p className="text-center text-warm-muted text-xs italic">{msg.content}</p>
            ) : msg.role === 'user' ? (
              <div className="flex flex-col items-end">
                <p className="text-warm-muted text-xs mb-1">Dixith</p>
                <p className="text-warm-white text-right max-w-lg">{msg.content}</p>
              </div>
            ) : (
              <div className="flex flex-col items-start">
                <p className="text-warm-muted text-xs mb-1">{persona.doppelName}</p>
                <div className={`${getBackgroundColor()} rounded-2xl px-5 py-4 max-w-lg`}>
                  <p className="text-warm-white">{msg.content}</p>
                </div>
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="flex flex-col items-start">
            <p className="text-warm-muted text-xs mb-1">{persona.doppelName}</p>
            <div className={`${getBackgroundColor()} rounded-2xl px-5 py-4`}>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-warm-muted rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
                <span className="w-2 h-2 bg-warm-muted rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                <span className="w-2 h-2 bg-warm-muted rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-warm-border px-6 py-4">
        <p className="text-warm-muted text-xs italic mb-3 text-center">
          {persona.coreWound}
        </p>
        <div className="flex gap-3 items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Say anything."
            className="flex-1 bg-transparent border-b border-warm-border focus:border-warm-gold outline-none text-warm-white placeholder-warm-muted py-2"
          />
          <button
            onClick={handleSend}
            className="text-warm-gold hover:text-warm-white text-sm md:hidden"
          >
            send
          </button>
        </div>
      </div>
    </div>
  )
}
