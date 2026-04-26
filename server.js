import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Load environment variables
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Import the serverless functions
const generatePersonaModule = await import('./api/generate-persona.js')
const chatModule = await import('./api/chat.js')

const generatePersonaHandler = generatePersonaModule.default
const chatHandler = chatModule.default

// Wrap serverless functions for Express
app.post('/api/generate-persona', async (req, res) => {
  try {
    await generatePersonaHandler(req, res)
  } catch (error) {
    console.error('Error in generate-persona:', error)
    res.status(500).json({ error: error.message })
  }
})

app.post('/api/chat', async (req, res) => {
  try {
    await chatHandler(req, res)
  } catch (error) {
    console.error('Error in chat:', error)
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`)
})
