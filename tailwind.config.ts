import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#eef2f5",
        navy: "#1c3766",
        primary: { DEFAULT: "#004c89", foreground: "#ffffff" },
        secondary: "#bac5cd",
        muted: { DEFAULT: "#dce4ea", foreground: "#4d6680" },
        card: "#ffffff",
        border: "#c5d0d8",
        ok: "#1f6b74",
        warn: "#8a5a22",
        danger: "#8a3530",
      },
      borderRadius: {
        control: "6px",
        card: "16px",
      },
      fontFamily: {
        body: ["Lato", "system-ui", "sans-serif"],
        heading: ["Poppins", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
