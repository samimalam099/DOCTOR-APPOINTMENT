/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
        },
        medical: {
          blue: '#1E3A8A',
          teal: '#0D9488',
          emerald: '#059669',
          accent: '#3B82F6',
        }
      }
    },
  },
  plugins: [],
}
