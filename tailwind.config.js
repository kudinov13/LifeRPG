/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'rpg-dark': '#0a0a0f',
        'rpg-darker': '#050508',
        'rpg-purple': '#8b5cf6',
        'rpg-blue': '#3b82f6',
        'rpg-green': '#10b981',
        'rpg-gold': '#f59e0b',
        'rpg-red': '#ef4444',
        'rpg-pink': '#ec4899',
      },
      boxShadow: {
        'rpg': '0 0 20px rgba(139, 92, 246, 0.3)',
        'rpg-gold': '0 0 20px rgba(245, 158, 11, 0.3)',
        'rpg-green': '0 0 20px rgba(16, 185, 129, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(139, 92, 246, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
