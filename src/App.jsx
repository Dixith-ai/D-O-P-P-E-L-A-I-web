import { useState } from 'react'
import Intro from './components/Intro'
import Intake from './components/Intake'
import Synthesis from './components/Synthesis'
import Chat from './components/Chat'

function App() {
  const [screen, setScreen] = useState('intro')
  const [answers, setAnswers] = useState({})
  const [persona, setPersona] = useState(null)

  return (
    <div className="min-h-screen bg-warm-black">
      {screen === 'intro' && <Intro onStart={() => setScreen('intake')} />}
      {screen === 'intake' && (
        <Intake 
          onComplete={(finalAnswers) => {
            setAnswers(finalAnswers)
            setScreen('synthesis')
          }} 
        />
      )}
      {screen === 'synthesis' && (
        <Synthesis 
          answers={answers}
          onComplete={(generatedPersona) => {
            setPersona(generatedPersona)
            setScreen('chat')
          }}
        />
      )}
      {screen === 'chat' && persona && <Chat persona={persona} />}
    </div>
  )
}

export default App
