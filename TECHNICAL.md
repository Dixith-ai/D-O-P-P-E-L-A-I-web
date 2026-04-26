
<div align="center">

&nbsp;

```
◈  DOPPEL AI  —  TECHNICAL DOCUMENTATION
```

&nbsp;

*Everything under the hood. For the people who want to know how it actually works.*

&nbsp;

</div>

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Why](#2-tech-stack--why)
3. [Architecture](#3-architecture)
4. [AI & Model Details](#4-ai--model-details)
5. [Prompt Engineering](#5-prompt-engineering)
6. [File Structure](#6-file-structure)
7. [Data Flow](#7-data-flow)
8. [Local Setup](#8-local-setup)
9. [Deploying to Vercel](#9-deploying-to-vercel)
10. [Environment Variables](#10-environment-variables)
11. [Known Limitations](#11-known-limitations)
12. [What's Next](#12-whats-next)

---

&nbsp;

## 1. Project Overview

Doppel AI is a GenAI web application that constructs a psychological alter ego — a "Doppel" — from a user's responses to eight behavioral scenarios. The Doppel is then available as a conversational AI across three distinct modes: Mirror, Shadow, and Ideal.

The core technical challenge this project solves: **generating a genuinely personalized AI persona from minimal input, without a database, without authentication, and without a persistent backend — in under 10 seconds.**

Everything runs in a single session. No data is stored anywhere. The persona lives in React state and dies when the tab closes.

---

&nbsp;

## 2. Tech Stack & Why

&nbsp;

### Frontend — `React + Vite`

**What:** React 18 with Vite as the build tool.

**Why:** Vite's dev server starts instantly and HMR is near-zero latency — critical for fast iteration during development. React's component model maps cleanly to the four distinct screens (Intro → Intake → Synthesis → Chat), each managing their own state and transitions.

No Redux, no Zustand. Pure `useState` and `useEffect` throughout. The app's state is simple enough that a global state library would be overhead, not help.

&nbsp;

### Styling — `TailwindCSS`

**What:** Utility-first CSS framework with a fully custom color palette configured in `tailwind.config.js`.

**Why:** Tailwind's purging ensures the final CSS bundle only contains what's actually used. The custom warm color palette (`warm-black`, `warm-gold`, `warm-card` etc.) is defined once in config and used consistently across every component — design consistency enforced at the tooling level, not by convention.

&nbsp;

### AI Inference — `Groq`

**What:** Groq's inference API running `llama-3.3-70b-versatile`.

**Why Groq over OpenAI/Gemini/Anthropic:**
- **Speed.** Groq runs on custom LPU (Language Processing Unit) hardware, not GPUs. Response latency is dramatically lower than standard inference providers — typically under 1 second for short completions. In a chat interface, this latency difference is immediately perceptible and directly impacts how *alive* the Doppel feels.
- **Free tier.** Groq's free tier is generous enough for a prototype with no rate limit concerns during a demo.
- **Open weights model.** Using Llama 3.3 (Meta's open-source model) rather than a proprietary model is a deliberate choice — it demonstrates awareness of the open-source LLM ecosystem and avoids vendor lock-in.

**Why `llama-3.3-70b-versatile` specifically:**
- 70B parameter model — large enough for nuanced personality generation and psychologically coherent responses
- The `-versatile` variant is optimized for instruction following and creative generation, both of which are central to Doppel's use case
- Previous model (`llama3-70b-8192`) was decommissioned by Groq; this is the current recommended replacement

&nbsp;

### Backend — `Vercel Serverless Functions`

**What:** Two serverless functions in the `/api` directory — `generate-persona.js` and `chat.js`.

**Why serverless over Express:**
- Zero infrastructure to manage
- Auto-scales with zero configuration
- Deploys atomically with the frontend on Vercel — one command, one deployment, one URL
- API key never touches the frontend bundle — it lives only in `process.env` on the server side

**For local development:** An Express server (`server.js`) mirrors the serverless functions so the same API routes work locally. Vite proxies all `/api/*` requests to this local Express server on port 3001.

&nbsp;

### Deployment — `Vercel`

**What:** Vercel's platform for hosting the React app and running the serverless functions.

**Why:** Vercel is the natural deployment target for Vite + serverless functions. The `vercel.json` routing config handles everything — `/api/*` routes to functions, everything else serves the React app. Zero-config deployment from a GitHub push.

&nbsp;

### Typography — `Cormorant Garamond + Inter`

**What:** Two Google Fonts loaded via `index.html`.

**Why this specific combination:**
- `Cormorant Garamond` — a high-contrast serif with literary, slightly antiquarian character. Used exclusively for headings and scenario questions. Creates the philosophical, depth-psychology aesthetic.
- `Inter` — the most readable sans-serif at small sizes on screens. Used for all UI text. Clean and neutral.
- The contrast between them is intentional: poetic and functional coexisting — which is exactly what the app is trying to do.

---

&nbsp;

## 3. Architecture

```
┌─────────────────────────────────────────────┐
│                  BROWSER                     │
│                                              │
│   React App (Vite)                           │
│   ┌──────────┐  ┌────────┐  ┌────────────┐  │
│   │  Intro   │→ │ Intake │→ │ Synthesis  │  │
│   └──────────┘  └────────┘  └─────┬──────┘  │
│                                   │          │
│                             ┌─────▼──────┐  │
│                             │    Chat    │  │
│                             └─────┬──────┘  │
└───────────────────────────────────┼─────────┘
                                    │
                          POST /api/*
                                    │
┌───────────────────────────────────▼─────────┐
│           VERCEL SERVERLESS FUNCTIONS        │
│                                              │
│   /api/generate-persona.js                   │
│   /api/chat.js                               │
│                                              │
│   Reads: process.env.VITE_GROQ_API_KEY       │
└───────────────────────────────────┬─────────┘
                                    │
                          Groq API (HTTPS)
                                    │
┌───────────────────────────────────▼─────────┐
│              GROQ INFERENCE                  │
│         llama-3.3-70b-versatile              │
└─────────────────────────────────────────────┘
```

**No database. No auth. No sessions. All state lives in React.**

---

&nbsp;

## 4. AI & Model Details

&nbsp;

### Persona Generation

**Endpoint:** `POST /api/generate-persona`  
**Model:** `llama-3.3-70b-versatile`  
**Temperature:** `0.8` — high enough for creative, unique persona generation; low enough for JSON structure reliability  
**Max tokens:** `2000`

The persona generation call takes all 8 scenario answers and returns a structured JSON object containing:

| Field | Description |
|---|---|
| `doppelName` | A single poetic word — the alter ego's name |
| `traits` | 4 honest psychological observations |
| `coreWound` | One sentence — the fear or need driving the user's behavior |
| `mirrorPrompt` | System prompt for Mirror mode |
| `shadowPrompt` | System prompt for Shadow mode |
| `idealPrompt` | System prompt for Ideal mode |
| `openingMessage` | The Doppel's first message — uncanny, specific, reference-based |

&nbsp;

### Chat

**Endpoint:** `POST /api/chat`  
**Model:** `llama-3.3-70b-versatile`  
**Temperature:** `0.8`  
**Max tokens:** `1000`

Every chat message sends the full conversation history. The model has no persistent memory — context is maintained entirely client-side in a `messages` array in React state, which is reconstructed and sent with every request.

```js
// What gets sent to Groq on every message
{
  model: "llama-3.3-70b-versatile",
  messages: [
    { role: "system", content: systemPrompt },   // mode-specific
    { role: "user", content: "first message" },
    { role: "assistant", content: "first reply" },
    { role: "user", content: "second message" },  // latest
  ]
}
```

---

&nbsp;

## 5. Prompt Engineering

The quality of Doppel's responses lives entirely in the prompts. Three decisions worth noting:

&nbsp;

**1. The persona generation prompt instructs the model to act as a "depth psychologist"**

This framing shifts the model's output register from chatbot to analytical — it generates trait observations rather than flattering labels, and the `coreWound` field in particular benefits from this framing. Without it, the model tends toward generic personality-quiz language.

&nbsp;

**2. Each mode's system prompt explicitly forbids assistant behavior**

All three mode prompts contain variations of *"not an assistant, not a therapist — just him, in a mirror."* This is necessary because LLMs default to helpful, deferential assistant behavior. The Mirror mode especially requires the model to drop this entirely and respond as the user would — which means sometimes being avoidant, sometimes being defensive, sometimes being terse. The prompt has to fight the model's training to achieve this.

&nbsp;

**3. JSON output reliability**

Groq's Llama occasionally wraps JSON responses in markdown code blocks (` ```json ``` `). The `generate-persona.js` function strips these with a regex before parsing:

```js
const clean = raw.replace(/```json|```/g, '').trim();
const persona = JSON.parse(clean);
```

Without this, the app breaks silently roughly 20-30% of the time.

---

&nbsp;

## 6. File Structure

```
doppel-ai/
│
├── api/                          # Vercel serverless functions
│   ├── generate-persona.js       # Persona generation — calls Groq
│   └── chat.js                   # Chat endpoint — calls Groq
│
├── src/
│   ├── components/
│   │   ├── Intro.jsx             # Landing screen
│   │   ├── Intake.jsx            # 8-scenario questionnaire
│   │   ├── Synthesis.jsx         # Loading screen + API call
│   │   └── Chat.jsx              # Chat interface (all 3 modes)
│   ├── App.jsx                   # Root — manages screen state
│   ├── main.jsx                  # React entry point
│   └── index.css                 # Global styles + Tailwind
│
├── server.js                     # Local Express server (dev only)
├── index.html                    # HTML entry + Google Fonts
├── vite.config.js                # Vite config + /api proxy
├── vercel.json                   # Vercel routing config
├── tailwind.config.js            # Custom warm color palette
├── postcss.config.js             # PostCSS for Tailwind
├── package.json                  # Dependencies + scripts
├── .env                          # API key (not committed)
├── .env.example                  # Template
├── .gitignore                    # Excludes .env, node_modules, dist
├── README.md                     # Project README (non-technical)
└── TECHNICAL.md                  # This file
```

---

&nbsp;

## 7. Data Flow

### Persona Generation Flow

```
User completes Scenario 8
        ↓
Intake.jsx passes answers object to App.jsx
        ↓
App.jsx renders Synthesis.jsx with answers
        ↓
Synthesis.jsx → POST /api/generate-persona { answers }
        ↓
generate-persona.js reads VITE_GROQ_API_KEY from process.env
        ↓
Groq API called with persona generation prompt
        ↓
Response parsed, markdown stripped, JSON validated
        ↓
Persona object returned to Synthesis.jsx
        ↓
App.jsx stores persona in state, transitions to Chat.jsx
```

&nbsp;

### Chat Message Flow

```
User types message, presses Enter
        ↓
Chat.jsx appends message to conversationHistory state
        ↓
POST /api/chat { systemPrompt, history, userMessage }
        ↓
chat.js reads API key, constructs full messages array
        ↓
Groq API called with system prompt + full history
        ↓
Reply text returned to Chat.jsx
        ↓
Appended to conversationHistory, rendered in UI
```

---

&nbsp;

## 8. Local Setup

**Prerequisites:** Node.js 18+, a Groq API key (free at [console.groq.com](https://console.groq.com))

```bash
# 1. Clone the repository
git clone https://github.com/your-username/doppel-ai.git
cd doppel-ai

# 2. Install dependencies
npm install

# 3. Add your API key
cp .env.example .env
# Open .env and replace 'your_key_here' with your actual Groq key

# 4. Run the app
npm run dev
```

`npm run dev` starts two processes concurrently:
- Vite dev server on `http://localhost:5173`
- Express API server on `http://localhost:3001`

Vite proxies all `/api/*` requests to Express, mirroring the Vercel production setup exactly.

---

&nbsp;

## 9. Deploying to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

On first deploy, Vercel will ask you to link to a project. After that, `vercel --prod` deploys to production.

**Critical:** Add `VITE_GROQ_API_KEY` to your Vercel project's environment variables in the Vercel dashboard under **Settings → Environment Variables**. Without this, the serverless functions will have no API key and all calls will fail silently.

The `vercel.json` handles all routing automatically:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

&nbsp;

## 10. Environment Variables

| Variable | Where | Description |
|---|---|---|
| `VITE_GROQ_API_KEY` | `.env` (local), Vercel dashboard (prod) | Groq API key — server-side only, never in frontend bundle |

That's it. One variable. The entire app runs on one API key.

---

&nbsp;

## 11. Known Limitations

**Hardcoded username**
The name "Dixith" is hardcoded throughout — in the intro copy, the system prompts, and the persona generation prompt. To make this multi-user, an onboarding name input would need to be added and threaded through all prompts dynamically.

**No persistence**
All state is in React. Refreshing the page loses the Doppel entirely. A future version would store the persona in `localStorage` or a database so the Doppel persists across sessions and refines over time.

**No conversation memory across sessions**
The conversational history array resets on every page load. The Doppel has no memory of previous conversations.

**JSON parsing fragility**
The persona generation relies on the model returning valid JSON. Temperature 0.8 occasionally produces malformed output. The current fix (stripping markdown, then parsing) handles ~95% of cases. A more robust solution would use Groq's structured output mode or a retry mechanism.

**Single user assumption**
The app is built for one user at a time, in one session, with no multi-tenancy considerations. Fine for a prototype, not for production.

---

&nbsp;

## 12. What's Next

The prototype establishes the core loop. A production version would extend it in the following directions:

- **User accounts + persistent Doppel** — the Doppel refines with every session, remembers past conversations, tracks how the user changes over time
- **Dynamic onboarding** — name and basic context captured at start, threaded through all prompts
- **Expanded intake** — voice input, open-ended text responses, reaction-time measurement for deeper signal
- **Storyline mode** — branching narrative where user and Doppel face the same choices and paths diverge
- **Duel mode** — user debates their Doppel on a topic; the Doppel knows their own counterarguments
- **Personality audit** — periodic reports showing psychological pattern changes over time
- **Streaming responses** — Groq supports streaming; implementing it would make responses feel more alive
- **Structured outputs** — use Groq's JSON mode for guaranteed valid persona generation

---

&nbsp;

<div align="center">

---

&nbsp;

`◈ DOPPEL AI` &nbsp;·&nbsp; Technical Documentation &nbsp;·&nbsp; 2025

*For the human side of this project → [README.md](./README.md)*

&nbsp;

</div>
