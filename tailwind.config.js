/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: {
          DEFAULT: '#006d77',
          deep: '#0b2e33',
        },
        aqua: {
          DEFAULT: '#83c5be',
        },
        mist: {
          DEFAULT: '#edf6f9',
          deep: '#e0eff4',
        },
        blush: {
          DEFAULT: '#ffddd2',
        },
        terracotta: {
          DEFAULT: '#e29578',
          dark: '#c97455',
        },
        ink: {
          DEFAULT: '#0b2e33',
          soft: '#006d77',
          muted: '#3b5d62',
        },
        cream: {
          DEFAULT: '#edf6f9',
          deep: '#e0eff4',
        },
        tan: {
          DEFAULT: '#e29578',
          dark: '#006d77',
          light: '#83c5be',
        },
      },
      fontFamily: {
        display: ['"Archivo"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        mega: '0.28em',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
};
