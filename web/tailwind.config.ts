import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        card: 'var(--card)',
        card2: 'var(--card2)',
        line: 'var(--line)',
        'line-hi': 'var(--line-hi)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        blue: 'var(--blue)',
        orange: 'var(--orange)',
        red: 'var(--red)',
        yellow: 'var(--yellow)',
        green: 'var(--green)',
        accent: 'var(--accent)',
        focus: 'var(--focus)',
      },
      borderRadius: { DEFAULT: 'var(--r)' },
      boxShadow: { card: 'var(--sh)' },
      fontFamily: {
        sans: ['"Tajawal"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
