/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts,scss}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F3EC',
        beige: '#E8DED0',
        burgundy: {
          DEFAULT: '#4A1725',
          light: '#6B2D3E',
          dark: '#3A1019',
        },
        champagne: {
          DEFAULT: '#C9A96E',
          light: '#D4BA87',
          dark: '#B89555',
        },
        charcoal: '#252323',
        'warm-gray': '#77716A',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Playfair Display', 'DM Serif Display', 'Georgia', 'serif'],
        sans: ['Inter', 'Manrope', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display': ['clamp(3rem, 8vw, 7rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'heading': ['clamp(2rem, 5vw, 4rem)', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
        'subheading': ['clamp(1.25rem, 3vw, 2rem)', { lineHeight: '1.2', letterSpacing: '0.02em' }],
        'body-lg': ['1.125rem', { lineHeight: '1.7' }],
        'eyebrow': ['0.75rem', { lineHeight: '1', letterSpacing: '0.25em' }],
      },
      spacing: {
        'section': 'clamp(5rem, 12vh, 10rem)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
        '800': '800ms',
      },
      backdropBlur: {
        'xs': '2px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
    },
  },
  plugins: [],
};
