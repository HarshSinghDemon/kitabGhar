/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        editorial: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        reading: ['Literata', 'Newsreader', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        desk: '#DDD8CE',
        paper: {
          DEFAULT: 'rgb(var(--bg-rgb) / <alpha-value>)',
          subtle: 'rgb(var(--bg-subtle-rgb) / <alpha-value>)',
          surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
          border: 'rgb(var(--border-rgb) / <alpha-value>)',
          sheet: '#FAF8F4',
        },
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        ink: {
          DEFAULT: 'rgb(var(--text-rgb) / <alpha-value>)',
          body: '#5E5B55',
          muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
          soft: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
          charcoal: '#2B2A29',
        },
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'rgb(var(--accent-hover-rgb) / <alpha-value>)',
          soft: 'var(--accent-soft)',
          coral: '#DF6C6C',
        },
        sage: {
          DEFAULT: 'rgb(var(--sage-rgb) / <alpha-value>)',
          soft: 'var(--sage-soft)',
        },
      },
      boxShadow: {
        book: '0 18px 34px -10px rgba(31, 30, 28, 0.28), 0 8px 16px -6px rgba(31, 30, 28, 0.16)',
        'book-lg': '0 28px 54px -12px rgba(31, 30, 28, 0.36), 0 14px 24px -8px rgba(31, 30, 28, 0.2)',
        spread: '0 24px 60px -18px rgba(72, 63, 49, 0.22)',
        card: '0 1px 2px rgba(31, 30, 28, 0.04)',
      },
    },
  },
  plugins: [],
};
