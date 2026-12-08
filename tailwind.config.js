/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', "sans-serif"] },
      colors: {
        brand: {
          primary: "rgb(var(--brand-primary) / <alpha-value>)",
          hover: "rgb(var(--brand-hover) / <alpha-value>)",
          tint: "rgb(var(--brand-tint) / <alpha-value>)",
        },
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
