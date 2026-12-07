import type { Config } from "tailwindcss";

/*
 * Tailwind is mapped onto the Mentorled Design System (styles/mentorled/tokens.css).
 * The stock palettes are replaced with the system's ink, paper, green and state
 * ramps, so any utility class left in a page still lands on a system colour.
 * Category colours (purple, violet, pink, teal…) collapse to ink: in this system
 * colour carries state, never category.
 */

const ink = {
  50: '#f6f8f7',  // mtl-paper   — bg-sunken
  100: '#ecefee', // mtl-paper-2 — bg-muted
  200: '#d5dade', // mtl-line    — border
  300: '#aeb6bc', // mtl-ink-300
  400: '#7f8990', // mtl-ink-400 — border-strong
  500: '#5e6870', // mtl-ink-500 — fg3
  600: '#414a51', // mtl-ink-700 — fg2
  700: '#2e353b', // mtl-ink-800 — dark border
  800: '#1c2125', // dark bg-raised
  900: '#23292e', // mtl-ink-900 — fg1
  950: '#14181b', // dark bg
};

const green = {
  50: '#f1f9f2',
  100: '#e4f5e6', // success-bg
  200: '#c4e9c8',
  300: '#9bd8a2',
  400: '#67c471', // logo green (fill only)
  500: '#52b35e', // brand hover
  600: '#3a9a49', // success-mark
  700: '#1f6b32', // link / success text
  800: '#174f26',
  900: '#103a1c',
  950: '#0b2913',
};

const info = {
  50: '#f1f7fd',
  100: '#e3effa',
  200: '#c3dcf3',
  300: '#8ec1f0',
  400: '#5aa2e0',
  500: '#2f7bc4',
  600: '#276aaa',
  700: '#1f5e99',
  800: '#194b7a',
  900: '#152b40',
  950: '#0f1f2f',
};

const warning = {
  50: '#fffaf0',
  100: '#fef3d9',
  200: '#fbe3a8',
  300: '#f2c46b',
  400: '#e0a22b',
  500: '#b87a0c',
  600: '#9a650a',
  700: '#71430a',
  800: '#573308',
  900: '#3a2c0e',
  950: '#2a1f0a',
};

const danger = {
  50: '#fef5f2',
  100: '#fdece7',
  200: '#f9cfc4',
  300: '#f7b3a6',
  400: '#f28b78',
  500: '#db5a43',
  600: '#c8412c',
  700: '#a63623',
  800: '#862c1b',
  900: '#3d1b15',
  950: '#2b130f',
};

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        gray: ink, slate: ink, zinc: ink, neutral: ink, stone: ink,
        purple: ink, violet: ink, fuchsia: ink, pink: ink, indigo: info,
        green: green, emerald: green, teal: green, lime: green,
        blue: info, sky: info, cyan: info,
        yellow: warning, amber: warning, orange: warning,
        red: danger, rose: danger,
        brand: { ...green, green: '#67c471', dark: '#23292e' },
        // semantic tokens, theme-aware
        bg: 'var(--bg)',
        raised: 'var(--bg-raised)',
        sunken: 'var(--bg-sunken)',
        muted: 'var(--bg-muted)',
        fg1: 'var(--fg1)',
        fg2: 'var(--fg2)',
        fg3: 'var(--fg3)',
        line: 'var(--border)',
        'line-strong': 'var(--border-strong)',
        link: 'var(--link)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '12px',
        '3xl': '16px',
      },
      boxShadow: {
        // depth is a hairline: cards at rest carry no shadow
        sm: 'none',
        DEFAULT: 'none',
        md: 'none',
        lg: 'var(--shadow-raised)',
        xl: 'var(--shadow-overlay)',
        '2xl': 'var(--shadow-overlay)',
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },
    },
  },
  plugins: [],
};
export default config;
