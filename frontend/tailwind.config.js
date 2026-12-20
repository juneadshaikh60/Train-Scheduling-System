/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rail: {
          dark: {
            bg: '#0E1116',
            surface: '#161B22',
            card: '#161B22',
            border: '#262E3A',
            borderSubtle: '#1F242C',
            text: '#F0F4F8',
            muted: '#8B949E',
            hover: '#1F2633',
            teal: '#14B8A6',
            emerald: '#10B981',
            amber: '#EAB308',
            crimson: '#EF4444',
            blue: '#0EA5E9',
          },
          light: {
            bg: '#F6F7F9',
            surface: '#FFFFFF',
            card: '#FFFFFF',
            border: '#E2E6EC',
            borderSubtle: '#ECEEF2',
            text: '#111827',
            muted: '#525C6B',
            hover: '#F1F3F5',
            teal: '#0F766E',
            emerald: '#15803D',
            amber: '#B45309',
            crimson: '#B91C1C',
            blue: '#0369A1',
          }
        }
      }
    },
  },
  plugins: [],
}
