/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'warm-black': '#0e0c0a',
        'warm-surface': '#151210',
        'warm-card': '#1c1814',
        'warm-gold': '#c9a96e',
        'warm-white': '#e8e0d5',
        'warm-muted': '#6b6560',
        'warm-secondary': '#9c948a',
        'warm-border': '#2a2420',
        'shadow-tint': '#1a1010',
        'ideal-tint': '#0f1a12',
        'warm-error': '#8b4a3a',
      },
      fontFamily: {
        'serif': ['Cormorant Garamond', 'serif'],
        'sans': ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
