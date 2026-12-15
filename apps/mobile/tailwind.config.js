/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Design tokens live here. Use them as classes (bg-primary, text-muted), never raw hex in components.
      colors: {
        primary: { DEFAULT: "#4F46E5", foreground: "#FFFFFF" },
        background: "#F8FAFC",
        surface: "#FFFFFF",
        foreground: "#0F172A",
        muted: "#64748B",
        border: "#E2E8F0",
        success: "#16A34A",
        danger: "#DC2626",
      },
    },
  },
  plugins: [],
};
