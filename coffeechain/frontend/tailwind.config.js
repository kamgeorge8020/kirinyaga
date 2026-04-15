/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coop:  '#1D9E75',
        mill:  '#378ADD',
        buyer: '#D85A30',
        govt:  '#534AB7',
        bank:  '#1D9E75',
      }
    },
  },
  plugins: [],
}
