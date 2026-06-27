/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // DESIGN.md §3: replace these with the brief's 4-6 NAMED hex values,
      // and set the matching CSS variables in src/index.css. Keep both files
      // in sync so Tailwind utility classes (bg-accent, text-ink, etc.) work.
      colors: {
        ink: "var(--color-ink)",
        paper: "var(--color-paper)",
        "paper-raised": "var(--color-paper-raised)",
        accent: "var(--color-accent)",
        muted: "var(--color-muted)",
        sage: "var(--color-sage)",
        ember: "var(--color-ember)",
      },
      fontFamily: {
        // DESIGN.md §3: swap these for the chosen display/body pairing and
        // load the actual font files/links in index.html.
        display: ["var(--font-display)", "ui-sans-serif", "system-ui"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
      },
    },
  },
  plugins: [],
};
