/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', "sans-serif"] },
      colors: {
        brand: { primary: "#1D8BF8", hover: "#1474D6", tint: "#EFF6FF" },
        ink: { primary: "#0B0F19", secondary: "#64748B", muted: "#94A3B8" },
      },
      boxShadow: {
        card: "0 4px 20px rgba(10, 15, 25, 0.06)",
        pill: "0 6px 24px rgba(10, 15, 25, 0.08)",
      },
    },
  },
  plugins: [],
};
