/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0B0708",
        "void-raised": "#160D0F",
        "void-inset": "#080506",
        blood: "#C41E3A",
        "blood-hot": "#E8344A",
        "blood-dry": "#6B101C",
        bone: "#E8DCC8",
        "bone-dim": "#9A8B7A",
        ash: "#5A4A4C",
        phosphor: "#9BFF8A",
        amber: "#F0A84B",
        focus: "#FF5A6A",
      },
      fontFamily: {
        sans: ["IBM Plex Sans", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
        serif: ["Instrument Serif", "serif"],
      },
      spacing: {
        18: "4.5rem",
      },
    },
  },
  plugins: [],
};
