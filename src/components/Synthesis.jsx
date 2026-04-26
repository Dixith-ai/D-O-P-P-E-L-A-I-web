import { useState, useEffect } from 'react'

const messages = [
  'Reading the shape of your answers...',
  "Finding the patterns you don't notice...",
  'Building the other you...',
  'Almost.'
]

export default function Synthesis({ answers, onComplete }) {
  const [messageIndex, setMessageIndex] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length)
    }, 2000)

    generatePersona()

    return () => clearInterval(interval)
  }, [])

  const generatePersona = async () => {
    try {
      const response = await fetch('/api/generate-persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('API Error:', response.status, errorText)
        throw new Error(`API returned ${response.status}: ${errorText}`)
      }

      const persona = await response.json()
      
      setIsComplete(true)
      setTimeout(() => {
        onComplete(persona)
      }, 3000)
    } catch (error) {
      console.error('Error generating persona:', error)
      alert(`Failed to generate persona: ${error.message}. Check console for details.`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <div 
        className="w-32 h-32 rounded-full border border-warm-gold mb-8"
        style={{
          animation: 'breathe 3s ease-in-out infinite'
        }}
      />
      
      <p className="text-warm-muted text-sm font-sans">
        {messages[messageIndex]}
      </p>

      <style>{`
        @keyframes breathe {
          0%, 100% { transform: scale(0.95); opacity: 0.6; }
          50% { transform: scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
