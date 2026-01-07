/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        mafia: {
          red: '#DC2626',
          dark: '#7F1D1D',
        },
        sheriff: {
          blue: '#2563EB',
          dark: '#1E3A8A',
        },
        healer: {
          green: '#16A34A',
          dark: '#166534',
        },
        villager: {
          amber: '#D97706',
          dark: '#92400E',
        },
        jester: {
          purple: '#9333EA',
          dark: '#581C87',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
