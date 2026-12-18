/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        primary: {
          50: '#f2f8f2',
          100: '#e0efe0',
          200: '#c2dfc4',
          300: '#96c79c',
          400: '#66a86f',
          500: '#448a4f',
          600: '#336e3d',
          700: '#2a5833',
          800: '#23472b',
          900: '#1d3a24',
          950: '#0e2014',
        },
        leaf: {
          50: '#f4fdf2',
          100: '#e5fbe1',
          200: '#cbf5c4',
          300: '#a2ea99',
          400: '#71d866',
          500: '#4cc23f',
          600: '#37a12e',
          700: '#2b7d26',
          800: '#246322',
          900: '#1f521f',
        },
        gold: {
          50: '#fdfaeb',
          100: '#faf2cb',
          200: '#f6e496',
          300: '#f1d05e',
          400: '#ecbe37',
          500: '#e0a41e',
          600: '#c48314',
          700: '#9d5f14',
          800: '#824a17',
          900: '#6f3d19',
        },
        charcoal: {
          50: '#f6f6f5',
          100: '#e8e8e6',
          200: '#d3d3cf',
          300: '#b5b5af',
          400: '#8f8f87',
          500: '#74746b',
          600: '#5c5c54',
          700: '#4b4b45',
          800: '#3f3f3a',
          900: '#333330',
          950: '#1c1c1a',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 40, 30, 0.05), 0 8px 24px -12px rgba(28, 40, 30, 0.18)',
        'card-hover':
          '0 2px 4px rgba(28, 40, 30, 0.06), 0 16px 40px -16px rgba(28, 40, 30, 0.28)',
      },
      backgroundImage: {
        'hero-field':
          'linear-gradient(to bottom, rgba(14, 32, 20, 0.62), rgba(14, 32, 20, 0.78))',
        'soft-canvas': 'linear-gradient(180deg, #fbfcf9 0%, #f3f7f1 100%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease both',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};
