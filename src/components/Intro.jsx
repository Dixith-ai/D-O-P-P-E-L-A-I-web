import { useState, useEffect } from 'react'

export default function Intro({ onStart }) {
  const [showHeading, setShowHeading] = useState(false)
  const [showSubtext, setShowSubtext] = useState(false)
  const [showCTA, setShowCTA] = useState(false)

  useEffect(() => {
    setTimeout(() => setShowHeading(true), 800)
    setTimeout(() => setShowSubtext(true), 1400)
    setTimeout(() => setShowCTA(true), 2000)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="absolute top-8 text-warm-gold text-xs tracking-[0.3em] uppercase font-sans">
        DOPPEL
      </div>
      
      <div className="text-center max-w-4xl">
        <h1 
          className={`font-serif text-[clamp(2.5rem,8vw,5rem)] leading-tight mb-6 text-warm-white transition-opacity duration-700 ${
            showHeading ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Who are you when no one's watching?
        </h1>
        
        <p 
          className={`text-warm-muted text-sm mb-12 transition-opacity duration-700 ${
            showSubtext ? 'opacity-100' : 'opacity-0'
          }`}
        >
          Dixith, your other self is ready to meet you.
        </p>
        
        <button
          onClick={onStart}
          className={`text-warm-gold hover:text-warm-white text-base font-sans transition-opacity duration-700 ${
            showCTA ? 'opacity-100' : 'opacity-0'
          } hover:underline underline-offset-4`}
        >
          I'm ready
        </button>
      </div>
    </div>
  )
}
