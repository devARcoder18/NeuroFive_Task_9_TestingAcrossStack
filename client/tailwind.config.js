/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#12132B",
          light: "#1D2044",
        },
        surface: "#FFFFFF",
        canvas: "#F5F6FB",
        border: {
          DEFAULT: "#E6E8F2",
          soft: "#EEF0F8",
        },
        text: {
          DEFAULT: "#14152B",
          muted: "#6E7191",
          faint: "#9A9DBB",
        },
        brand: {
          DEFAULT: "#5B5BD6",
          light: "#EEF0FE",
          dark: "#4340B0",
        },
        positive: "#17A673",
        negative: "#E5484D",
        amber: "#F5A524",
        cyan: "#17B8C4",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(18, 19, 43, 0.04), 0 8px 24px -12px rgba(18, 19, 43, 0.10)",
        floating: "0 12px 32px -8px rgba(18, 19, 43, 0.18)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.6)", opacity: "0.4" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "pulse-dot": "pulseDot 1.8s ease-in-out infinite",
        "fade-up": "fadeUp 0.3s ease-out",
      },
    },
  },
  plugins: [],
};
