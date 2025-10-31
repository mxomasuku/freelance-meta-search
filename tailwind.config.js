// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        charcoal: "#1C1C1E",
        charcoal2: "#2C2C2E",
        charcoal3: "#3A3A3C",
        brand: {
          orange: "#F97316",
          orange600: "#EA580C",
          orange700: "#C2410C",
        },
      },
      borderRadius: {
        xl2: "1rem",
      }
    },
  },
  plugins: [],
};