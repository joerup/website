/** @type {import('tailwindcss').Config} */
module.exports = {
  // in the town, by its own day and night
  darkMode: ['variant', ['.dark &', '.town.night &']],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
 
    // Or if using `src` directory:
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        scroll: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(calc(-2200px))' }, // Adjust this based on the total width of your images
        },
        scrollReverse: {
          '0%': { transform: 'translateX(calc(-2200px))' },
          '100%': { transform: 'translateX(0)' }, // Adjust this based on the total width of your images
        },
      },
      animation: {
        scroll1: 'scroll 35s linear infinite',
        scroll2: 'scrollReverse 35s linear infinite',
      },
      fontFamily: {
        'literata': ["Literata", "serif"],
      },
    },
  },
  plugins: [],
}