/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fdf8e7',
          100: '#faefc4',
          200: '#f5d97a',
          300: '#edc84a',
          400: '#d4a017',
          500: '#b88a10',
          600: '#a07810',
          700: '#78580c',
          800: '#503a08',
          900: '#281d04',
        },
        black: {
          deep:  '#0a0a0a',
          card:  '#111111',
          panel: '#1a1a1a',
          hover: '#222222',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Cinzel', 'Playfair Display', 'serif'],
      },
      backdropBlur: {
        xs: '4px',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
      },
      boxShadow: {
        gold:    '0 4px 18px rgba(212,160,23,0.35)',
        'gold-lg': '0 8px 32px rgba(212,160,23,0.45)',
        glass:   '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(212,160,23,0.08)',
        'glass-lg': '0 16px 48px rgba(0,0,0,0.6), inset 0 1px 0 rgba(212,160,23,0.1)',
      },
      animation: {
        'pulse-gold': 'pulse-gold 2s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in':    'fadeIn 0.35s ease-out',
        'slide-up':   'slideUp 0.4s ease-out',
        shimmer:      'shimmer 2.5s linear infinite',
        float:        'float 6s ease-in-out infinite',
      },
      keyframes: {
        'pulse-gold': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 rgba(212,160,23,0)' },
          '50%':       { opacity: '0.75', boxShadow: '0 0 10px 3px rgba(212,160,23,0.3)' },
        },
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
