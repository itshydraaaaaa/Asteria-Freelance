import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Asteria identity v3.0 — product tokens (charter v2.1, Brand Guidelines p.17)
        black: '#12201F', // ink: body text in apps
        ast: {
          primary: '#11606E',          // teal-900 · primary actions, links (= Deep Teal)
          light:   '#60C8D4',          // teal-400 · focus rings, highlights on dark
          'light-contrast': '#11606E',
          sky:     '#50CBD4',          // brand Aqua
          'sky-contrast': '#11606E',
          dark:    '#0B4A55',          // surface-dark-2 · dark panels in product
          black:   '#12201F',
          white:   '#FFFFFF',
          surface: '#F5F8F8',          // surface-alt · app background
          muted:   '#E2E8E7',          // line · borders, dividers
          gray:    '#4B5C5C',          // ink-soft · secondary text
          faint:   '#8A9695',          // ink-faint · placeholders, disabled
          ink:     '#12201F',
          // brand palette (marketing pages)
          ivory:   '#F6F6F4',
          navy:    '#0B0F14',
          aqua:    '#50CBD4',
          cyan:    '#13A4A4',
          teal:    '#11606E',
        },
      },
      fontFamily: {
        // Use CSS variables so we can swap/override in globals.css
        display: ['var(--font-display)', 'Georgia', 'serif'],
        heading: ['var(--font-heading)', 'system-ui', 'sans-serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      borderRadius: {
        control: '10px',
        card: '16px',
      },
      letterSpacing: {
        widest2: '0.2em',
      },
    },
  },
  plugins: [],
}

export default config
