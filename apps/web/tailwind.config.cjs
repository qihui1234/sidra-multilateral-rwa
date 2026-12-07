/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mizan: {
          green: "#0B3D2E",
          green2: "#0F5138",
          gold: "#D4AF37",
          gold2: "#F0D27A",
          bg: "#07120E",
          card: "#0D1F18",
          muted: "#8FB3A3",
          text: "#E8F1EC"
        }
      }
    }
  },
  plugins: []
};
