/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'thai-gold': '#FFD700',
        'thai-red': '#DC143C',
        'thai-blue': '#003DA5',
        'thai-saffron': '#FF8C00',
        'thai-emerald': '#50C878',
        'thai-sunset': '#FF6B35',
        'thai-temple': '#8B4513',
        'thai-lotus': '#FFB6C1'
      },
      fontFamily: {
        'thai': ['Kanit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}