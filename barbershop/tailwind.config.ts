import type { Config } from "tailwindcss";

export default {
  // Hover styles only where there is a real pointer, so they never stick after a tap
  future: { hoverOnlyWhenSupported: true },
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        soot: "#0E0C0A",
        char: "#171411",
        smoke: "#2B2620",
        brass: { DEFAULT: "#BE9152", light: "#E3C48C", deep: "#7A5A2E" },
        bone: "#EDE5D8",
        ash: "#AFA392",
      },
      fontFamily: {
        display: ["var(--font-display)", "Optima", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        poster: ["clamp(3.1rem, 8.6vw, 9rem)", { lineHeight: "0.92", letterSpacing: "-0.015em" }],
        title: ["clamp(2.4rem, 5.4vw, 5.25rem)", { lineHeight: "1", letterSpacing: "-0.01em" }],
        head: ["clamp(1.65rem, 2.6vw, 2.5rem)", { lineHeight: "1.08" }],
        lead: ["clamp(1.08rem, 1.35vw, 1.3rem)", { lineHeight: "1.5" }],
      },
      maxWidth: { site: "1600px" },
      transitionTimingFunction: { blade: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
} satisfies Config;
