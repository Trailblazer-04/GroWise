/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        growise: {
          green: "#388E3C",
          greenLight: "#EAF3DE",
          greenBorder: "#C0DD97",
          red: "#C02C2C",
          redLight: "#FCEBEB",
          amber: "#BA7517",
          amberLight: "#FAEEDA",
          blue: "#185FA5",
          blueLight: "#E6F1FB",
          bg: "#F7F8F4",
          surface: "#FFFFFF",
          ink: "#18191A",
          muted: "#52534E",
          soft: "#9A9B94",
        },
      },
      boxShadow: {
        growise: "0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)",
      },
      fontFamily: {
        sans: ["DM Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
