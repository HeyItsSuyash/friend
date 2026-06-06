import type Config from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#000000",
        surface: "#151515",
        "text-primary": "#d6d1c4",
        "text-secondary": "#8e887d",
      },
      fontFamily: {
        mono: ['var(--font-plex-mono)', 'monospace'],
        geist: ['var(--font-geist-mono)', 'monospace'],
        serif: ['var(--font-cormorant)', 'serif'],
        spectral: ['var(--font-spectral)', 'serif'],
      },
    },
  },
  plugins: [],
};
export default config;
