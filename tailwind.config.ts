import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          red: 'var(--brand-red)',
          dark: 'var(--brand-dark)',
          light: 'var(--brand-light)',
          border: 'var(--brand-border)',
          white: 'var(--bg-brand-white)',
        },
      },
      fontFamily: {
        display: ['var(--font-anton)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      borderWidth: {
        '3': '3px',
      },
      boxShadow: {
        'solid': '4px 4px 0px 0px var(--shadow-color)',
        'solid-lg': '8px 8px 0px 0px var(--shadow-color)',
      },
      keyframes: {
        'grid-pan': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '20px 20px' },
        }
      },
      animation: {
        'grid-pan': 'grid-pan 1s linear infinite',
      },
      cursor: {
        default: 'url(/kaomoji.svg) 5 16, auto',
        pointer: 'url(/kaomoji-hover.svg) 5 16, pointer',
      }
    },
  },
  plugins: [],
};
export default config;
// trigger rebuild
