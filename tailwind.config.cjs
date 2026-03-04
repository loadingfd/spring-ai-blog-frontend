module.exports = {
  content: ["./index.html", "./src/**/*.{vue,ts,js}"],
  theme: {
    extend: {
      colors: {
        surface: "var(--panel)",
        accent: "var(--accent)",
      },
      borderRadius: {
        glass: "var(--radius)",
      },
      boxShadow: {
        glass: "var(--shadow-soft)",
      },
      backdropBlur: {
        glass: "var(--blur)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
