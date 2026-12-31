/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        neon: {
          DEFAULT: '#39FF14',
          soft: '#9BFF00',
          dim: '#22C55E',
          glow: 'rgba(57, 255, 20, 0.25)',
        },
        pitch: {
          950: '#05070A',
          900: '#0A0E14',
          850: '#0F151E',
          800: '#141B26',
          700: '#1D2636',
          600: '#2A364B',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Cairo"', 'sans-serif'],
        sans: ['"Inter"', '"Cairo"', 'system-ui', 'sans-serif'],
        arabic: ['"Cairo"', '"Inter"', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 24px rgba(57, 255, 20, 0.25)',
        'neon-strong': '0 0 40px rgba(57, 255, 20, 0.4)',
        glass: '0 8px 32px rgba(0, 0, 0, 0.45)',
      },
      animation: {
        'pulse-live': 'pulseLive 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        ticker: 'ticker 28s linear infinite',
        'ticker-rtl': 'tickerRtl 28s linear infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
      keyframes: {
        pulseLive: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(1.15)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        tickerRtl: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(50%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
