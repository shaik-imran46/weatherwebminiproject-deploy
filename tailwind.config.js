/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      boxShadow: {
        "glow": "0 0 30px rgba(56, 189, 248, 0.7)"
      }
    }
  },
  plugins: []
};
