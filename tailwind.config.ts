import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', md: '2rem', xl: '3rem' }, screens: { '2xl': '1400px' } },
    extend: {
      colors: {
        bg: v('bg'), surface: v('surface'), card: v('card'), soft: v('soft'), ink: v('ink'), muted: v('muted'), line: v('line'),
        primary: v('primary'), emerald: v('emerald'), accent: v('accent'), bronze: v('bronze'), sage: v('sage'),
        btn: v('btn'), 'btn-ink': v('btn-ink'), forest: '#123D32', charcoal: '#202B29', ivory: '#F7F6F0', cream: '#EFEDE4', gold: '#C6A15B',
      },
      fontFamily: { serif: ['var(--font-serif)', 'Georgia', 'serif'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
      boxShadow: {
        card: '0 1px 2px rgb(18 61 50 / 0.04), 0 8px 24px -12px rgb(18 61 50 / 0.18)',
        lift: '0 2px 4px rgb(18 61 50 / 0.06), 0 24px 48px -20px rgb(18 61 50 / 0.35)',
      },
      keyframes: { marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } } },
      animation: { marquee: 'marquee 40s linear infinite' },
    },
  },
  plugins: [],
} satisfies Config;
