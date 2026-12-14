/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#101D35",
        blue: "#23395B",
        lime: "#C7F36B",
        bg: "#F5F7FA",
        tgrey: "#64748B",
        success: "#16A36A",
        danger: "#DC4545",
      },
      fontFamily: { sans: ["Inter", "Manrope", "ui-sans-serif", "system-ui", "sans-serif"] },
      boxShadow: { soft: "0 8px 30px rgba(16,29,53,0.08)" },
    },
  },
  plugins: [],
};
