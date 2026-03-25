/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef8ff',
          100: '#d9f0ff',
          500: '#1f84e5',
          600: '#106ec7',
          700: '#0f5ca5'
        }
      }
    }
  },
  plugins: []
};