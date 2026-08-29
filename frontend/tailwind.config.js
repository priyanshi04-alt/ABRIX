/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          950: '#070b14',
          900: '#0c1427',
          850: '#111d38',
          800: '#17254a',
          700: '#233870',
          accent: '#00f0ff',
          neon: '#39ff14',
          danger: '#ff3366',
          warning: '#ffb703',
          purple: '#9d4edd',
        }
      }
    },
  },
  plugins: [],
}
