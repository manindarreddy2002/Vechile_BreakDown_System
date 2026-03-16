/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#FF6B00", dark: "#E55A00", light: "#FF8C3A" },
        dark: { DEFAULT: "#0F0F0F", card: "#1A1A1A", border: "#2A2A2A" }
      },
      fontFamily: { sans: ["Inter", "sans-serif"] }
    }
  },
  plugins: []
};
