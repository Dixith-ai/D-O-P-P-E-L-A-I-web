export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { systemPrompt, history, userMessage } = req.body
  const apiKey = process.env.VITE_GROQ_API_KEY

  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' })
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history
      .filter(msg => msg.role !== 'system')
      .map(msg => ({
        role: msg.role === 'doppel' ? 'assistant' : 'user',
        content: msg.content
      })),
    { role: 'user', content: userMessage }
  ]

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.9,
        max_tokens: 500
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Groq API request failed')
    }

    const data = await response.json()
    const reply = data.choices[0].message.content

    res.setHeader('Content-Type', 'application/json')
    res.status(200).json({ reply })
  } catch (error) {
    console.error('Error in chat:', error)
    res.setHeader('Content-Type', 'application/json')
    res.status(500).json({ error: error.message || 'Failed to get response' })
  }
}
