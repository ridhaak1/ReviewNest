/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0F1F3D", mid: "#1B3060", light: "#243C75" },
        amber: { DEFAULT: "#F5A623", soft: "#FFC94D", pale: "#FFF3D4" },
        surface: "#F8F9FC",
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 16px rgba(15,31,61,0.10)",
        amber: "0 4px 20px rgba(245,166,35,0.30)",
      },
      borderRadius: {
        xl: "16px",
        "2xl": "24px",
      },
    },
  },
  plugins: [],
};
