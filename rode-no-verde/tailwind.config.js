/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#060A08",
        card: "#111914",
        card2: "#17221B",
        line: "#1F2C24",
        verde: "#22C55E",
        vermelho: "#EF4444",
        amarelo: "#FACC15",
        muted: "#8A9A90",
      },
      fontFamily: { sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"] },
      borderRadius: { xl2: "20px" },
      keyframes: {
        pop: { "0%": { transform: "scale(.85)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
        fadein: { "0%": { opacity: "0", transform: "translateY(6px)" }, "100%": { opacity: "1", transform: "none" } },
      },
      animation: { pop: "pop .5s cubic-bezier(.2,.9,.3,1.2) both", fadein: "fadein .25s ease-out both" },
    },
  },
  plugins: [],
};
