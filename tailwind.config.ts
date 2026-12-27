/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#ECEEF2",
        app: "#FFFFFF",
        surface: "#F7F8FA",
        splash: "#F4A62A",
        brand: {
          primary: "#F5A623",
          hover: "#E59412",
          ink: "#111315",
        },
        text: {
          secondary: "#5F6672",
          muted: "#8E95A2",
        },
        border: {
          subtle: "#E6E9EF",
        },
        success: "#16A34A",
        danger: "#DC2626",
      },
      borderRadius: {
        card: "18px",
        pill: "9999px",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        frame: "0 24px 48px -12px rgba(17, 19, 21, 0.18)",
        card: "0 2px 8px -2px rgba(17, 19, 21, 0.06)",
        ambient: "0 0 40px rgba(245, 166, 35, 0.10)",
      },
      animation: {
        "pulse-soft": "pulse-soft 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.75" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
}
