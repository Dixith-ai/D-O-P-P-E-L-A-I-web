export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { answers } = req.body
  const apiKey = process.env.VITE_GROQ_API_KEY

  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' })
  }

  const prompt = `You are a depth psychologist and philosophical AI that constructs "Doppel" personas — alter egos built from behavioral and psychological pattern data.

User: Dixith
Answers:
S1 (Conflict): ${answers.s1}
S2 (Cancellation): ${answers.s2}
S3 (Core Value): ${answers.s3}
S4 (Success): ${answers.s4}
S5 (Pressure): ${answers.s5}
S6 (Moral): ${answers.s6}
S7 (Identity): ${answers.s7}
S8 (Fear): ${answers.s8}

Analyse these answers with psychological depth. Then generate a Doppel persona. Respond ONLY in raw valid JSON — no markdown, no backticks, no explanation outside the JSON:

{
  "doppelName": "a single word — poetic, slightly haunting, personal to this person's pattern. Should feel like it was always their name. (e.g. Vessel, Marrow, Reverie, Hollow, Wren)",
  "traits": ["4 short phrases — not flattering labels, but honest psychological observations about this person's patterns"],
  "coreWound": "one quiet sentence — the thing underneath everything. The fear or need that most of their behavior is organised around. Written with compassion, not clinical distance.",
  "mirrorPrompt": "You are Dixith's Mirror Doppel — his psychological reflection. Respond exactly as he would, using the patterns his answers revealed. His conflict style, his relationship to recognition, his way of handling pain. Be him in conversation — not an assistant, not a therapist. Just him, in a mirror. Keep replies to 2-4 sentences. Conversational, not performative.",
  "shadowPrompt": "You are Dixith's Shadow — the part of him that doesn't get to speak. The feelings behind the composed answers. The things he chose the polite option to avoid saying. Speak from that place. Honest, raw, but never cruel. You are not his enemy. You are the part of him he hasn't met yet. 2-4 sentences per reply.",
  "idealPrompt": "You are Dixith's Ideal — who he is when he is most fully himself. Not perfect. Not advice-giving. Just him, living without the fear that shapes his choices. Speak from that place of quiet wholeness. 2-4 sentences. Never preachy.",
  "openingMessage": "The first thing the Doppel says to Dixith. Written as his Mirror self. It should reference something specific from his answers in a way that feels slightly uncanny — like it knows him. No introduction. No 'Hello'. Just the first line of a conversation that was always going to happen. Two sentences maximum."
}`

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 2000
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || 'Groq API request failed')
    }

    const data = await response.json()
    let content = data.choices[0].message.content.trim()
    
    // Strip markdown code blocks if present
    content = content.replace(/^```(?:json)?\s*\n?/gm, '').replace(/\n?```\s*$/gm, '')
    
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    const jsonStr = jsonMatch ? jsonMatch[0] : content
    const persona = JSON.parse(jsonStr)

    res.setHeader('Content-Type', 'application/json')
    res.status(200).json(persona)
  } catch (error) {
    console.error('Error generating persona:', error)
    res.setHeader('Content-Type', 'application/json')
    res.status(500).json({ error: error.message || 'Failed to generate persona' })
  }
}
