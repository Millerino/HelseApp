import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Off-white backgrounds
        background: {
          DEFAULT: '#FAFAF9',
          card: '#FFFFFF',
          muted: '#F5F5F4',
        },
        // Almost-black text (not pure black)
        foreground: {
          DEFAULT: '#1C1917',
          muted: '#57534E',
          subtle: '#78716C',
        },
        // Accent colors (sparingly used)
        accent: {
          green: '#22C55E',
          greenMuted: '#DCFCE7',
          yellow: '#EAB308',
          yellowMuted: '#FEF9C3',
          red: '#EF4444',
          redMuted: '#FEE2E2',
          blue: '#3B82F6',
          blueMuted: '#DBEAFE',
        },
        // Border colors
        border: {
          DEFAULT: '#E7E5E4',
          muted: '#F5F5F4',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'page-header': ['1.625rem', { lineHeight: '2rem', fontWeight: '600' }],
        'card-title': ['0.9375rem', { lineHeight: '1.25rem', fontWeight: '600' }],
        'metric': ['1.5rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'secondary': ['0.875rem', { lineHeight: '1.25rem', fontWeight: '400' }],
        'small': ['0.8125rem', { lineHeight: '1.125rem', fontWeight: '400' }],
      },
      borderRadius: {
        'card': '1.25rem',
        'button': '0.75rem',
        'pill': '9999px',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.02), 0 1px 2px -1px rgb(0 0 0 / 0.02)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.03), 0 2px 4px -2px rgb(0 0 0 / 0.03)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
