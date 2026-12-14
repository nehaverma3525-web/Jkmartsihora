/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        emerald: {
          950: '#0a1f1a',
          900: '#0d2b23',
          800: '#12382e',
          700: '#1a4a3c',
          600: '#1f5c4b',
        },
        gold: {
          50: '#fdf9ec',
          100: '#faf0cd',
          200: '#f5e09a',
          300: '#efcd67',
          400: '#e9b83e',
          500: '#e0a12c',
          600: '#c8811f',
          700: '#a55e1a',
        },
        charcoal: {
          900: '#101512',
          800: '#181f1b',
          700: '#232d27',
          600: '#313d36',
        },
      },
      boxShadow: {
        'gold-glow': '0 0 40px -8px rgba(233, 184, 62, 0.45)',
        'card': '0 4px 24px -6px rgba(16, 21, 18, 0.12)',
        'card-hover': '0 16px 48px -12px rgba(16, 21, 18, 0.22)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
