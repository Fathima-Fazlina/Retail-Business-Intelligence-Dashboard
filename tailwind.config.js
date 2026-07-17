/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#2563EB", 50: "#EFF6FF", 600: "#2563EB", 700: "#1D4ED8" },
        secondary: { DEFAULT: "#10B981", 600: "#059669" },
        accent: { DEFAULT: "#F59E0B", 600: "#D97706" },
        surface: { light: "#F8FAFC", dark: "#0B1220" },
        panel: { light: "#FFFFFF", dark: "#111A2E" }
      },
      fontFamily: {
        display: ["Manrope", "ui-sans-serif", "system-ui"],
        body: ["Inter", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        soft: "0 2px 12px -2px rgba(15, 23, 42, 0.08)",
        glass: "0 8px 32px -4px rgba(15, 23, 42, 0.12)"
      },
      borderRadius: { xl2: "1.25rem" }
    }
  },
  plugins: []
};
