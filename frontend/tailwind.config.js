/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        arena: '#164B91',
        cobalt: '#1D4ED8',
        skyaccent: '#0EA5E9',
        ice: '#EFF6FF',
        frost: '#F6FAFF',
        ink: '#0B192C',
      },
    },
  },
  plugins: [],
}
