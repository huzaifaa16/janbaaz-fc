import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#040711", // Deep obsidian
          900: "#080E1E", // Main background
          850: "#0D162B", // Elevated background
          800: "#131F3B", // Card background
        },
        surface: {
          DEFAULT: "#111C35", // Primary card
          hover: "#172648",    // Hover card
          active: "#1E305B",   // Active card
          border: "rgba(255, 255, 255, 0.08)", // Crisp subtle border
          borderHover: "rgba(0, 245, 155, 0.35)",
        },
        pitch: {
          DEFAULT: "#00F59B", // Vivid Electric Emerald
          glow: "#10B981",
          hover: "#22FFAE",
          dark: "#059669",
          muted: "rgba(0, 245, 155, 0.12)",
        },
        electric: {
          cyan: "#38BDF8",
          amber: "#FBBF24",
          rose: "#F43F5E",
          purple: "#A855F7",
        },
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        display: ["Space Grotesk", "Outfit", "Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 25px -4px rgba(0, 245, 155, 0.25)",
        glowLg: "0 0 35px -5px rgba(0, 245, 155, 0.4)",
        glowAmber: "0 0 30px -4px rgba(251, 191, 36, 0.3)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "pitch-mesh": "radial-gradient(circle at 50% 0%, rgba(0, 245, 155, 0.08) 0%, transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
