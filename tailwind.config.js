/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        purple: {
          950: '#2D2A55',
          900: '#4A4580',
          800: '#5C57A0',
          700: '#6E68B8',
          600: '#7C6FCD',
          500: '#9589D8',
          400: '#ADA3E3',
          300: '#C9B8F0',
          200: '#DDD4F6',
          100: '#EEE8FB',
          50:  '#F8F5FF',
        },
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'purple-sm': '0 2px 8px rgba(124, 111, 205, 0.15)',
        'purple-md': '0 4px 20px rgba(124, 111, 205, 0.25)',
        'purple-lg': '0 8px 40px rgba(74, 69, 128, 0.3)',
        'card': '0 2px 16px rgba(74, 69, 128, 0.08)',
        'card-hover': '0 8px 32px rgba(74, 69, 128, 0.18)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'sparkle': 'sparkle 1.5s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        sparkle: { '0%, 100%': { opacity: 1, transform: 'scale(1)' }, '50%': { opacity: 0.6, transform: 'scale(0.85)' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
    },
  },
  plugins: [],
}
