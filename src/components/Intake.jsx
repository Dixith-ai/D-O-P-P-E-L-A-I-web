import { useState } from 'react'

const scenarios = [
  {
    id: 's1',
    question: 'Your manager publicly credits your idea to someone else in a meeting.',
    context: "Notice your first instinct — not what you wish you'd do.",
    options: [
      'I speak up immediately — "Actually, that was my idea."',
      'I say nothing but carry it with me for days',
      'I bring it up with them privately, later',
      'I let it go — credit was never really the point'
    ]
  },
  {
    id: 's2',
    question: 'A close friend cancels plans with you last minute, no real explanation.',
    context: 'What you say and what you feel are two different answers here.',
    options: [
      '"No worries at all!" — but something tightens inside',
      "I ask them directly what's going on",
      'Genuinely relieved — I needed the time alone',
      "I go quiet. I don't explain why."
    ]
  },
  {
    id: 's3',
    question: 'You can keep only one of these for the rest of your life.',
    context: 'The one that hurts most to give up is probably the real answer.',
    options: [
      'Control over your own life',
      'Being deeply loved by the people around you',
      "Being recognised for what you've created",
      "Security — knowing you'll always be okay"
    ]
  },
  {
    id: 's4',
    question: "You just did something you're genuinely proud of. The next ten minutes.",
    context: 'This one says more about you than almost anything else.',
    options: [
      'I tell someone immediately — I need a witness',
      "I sit with it alone for a while. It's mine first.",
      'I find a way to make it visible to the world',
      "I'm already thinking about what comes next"
    ]
  },
  {
    id: 's5',
    question: 'Everything is too much. Your plate is overflowing.',
    context: "What you actually do — not what you'd advise someone else to do.",
    options: [
      'I push through alone. Asking for help costs too much.',
      'I communicate, delegate, and cut what I have to',
      'I go quiet and disappear into myself',
      "I get snappy. I don't mean to, but I do."
    ]
  },
  {
    id: 's6',
    question: "You find out a close friend has been lying to you — about something that didn't hurt you directly.",
    context: "There's no right answer here. Only an honest one.",
    options: [
      'I confront them. Directly and immediately.',
      'I pull away without saying why',
      'I let it go — people are complicated',
      "I forgive. But I don't forget."
    ]
  },
  {
    id: 's7',
    question: 'The people who know you best would describe you as...',
    context: "Pick the one that's true, not the one you prefer.",
    options: [
      'Intense. Driven. A lot to be around sometimes.',
      "Warm — but there's a door that stays closed",
      'The one who makes it lighter just by being there',
      'The one people call when things fall apart'
    ]
  },
  {
    id: 's8',
    question: "The thing you don't say out loud, but it's there.",
    context: "You don't have to say it out loud now either. Just choose.",
    options: [
      "That I'll live an ordinary life and it won't have mattered",
      'That someone will truly know me — and leave anyway',
      "That I'll lose control of the life I've built",
      "That I'll end up alone in the end"
    ]
  }
]

export default function Intake({ onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [selectedOption, setSelectedOption] = useState(null)
  const [fade, setFade] = useState(true)

  const current = scenarios[currentIndex]
  const progress = ((currentIndex + 1) / scenarios.length) * 100

  const handleSelect = (optionIndex) => {
    setSelectedOption(optionIndex)
  }

  const handleContinue = () => {
    const newAnswers = { ...answers, [current.id]: current.options[selectedOption] }
    setAnswers(newAnswers)

    if (currentIndex < scenarios.length - 1) {
      setFade(false)
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1)
        setSelectedOption(null)
        setFade(true)
      }, 400)
    } else {
      onComplete(newAnswers)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="h-0.5 bg-warm-border">
        <div 
          className="h-full bg-warm-gold transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className={`flex-1 flex flex-col items-center justify-center px-6 py-12 transition-opacity duration-400 ${fade ? 'opacity-100' : 'opacity-0'}`}>
        <div className="max-w-2xl w-full text-center">
          <p className="text-warm-muted text-xs mb-8 font-sans">
            Scenario {currentIndex + 1} of {scenarios.length}
          </p>

          <h2 className="font-serif text-3xl md:text-4xl leading-relaxed mb-4 text-warm-white">
            {current.question}
          </h2>

          <p className="text-warm-muted text-sm italic mb-12">
            {current.context}
          </p>

          <div className="space-y-4 mb-12">
            {current.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                className={`block w-full text-left px-6 py-4 rounded-2xl transition-all ${
                  selectedOption === index
                    ? 'text-warm-gold'
                    : 'text-warm-muted hover:text-warm-white'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {selectedOption !== null && (
            <button
              onClick={handleContinue}
              className="text-warm-gold hover:text-warm-white text-sm font-sans"
            >
              {currentIndex === scenarios.length - 1 ? 'Meet my Doppel' : 'Continue'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
