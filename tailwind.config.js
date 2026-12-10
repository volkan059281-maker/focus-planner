/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: {
          50: '#fbf8f1',
          100: '#f6f1e5',
          200: '#ece4d1',
          300: '#dccfb2',
          400: '#c4b48f',
        },
        ink: {
          50: '#e8e9ea',
          100: '#c9cbce',
          300: '#8a8f96',
          500: '#5a5f66',
          600: '#454a51',
          700: '#32363b',
          800: '#272a2e',
          900: '#1e2023',
          950: '#17181a',
        },
        sage: {
          300: '#a9c5b4',
          400: '#8fb5a0',
          500: '#6f9a84',
          600: '#5b7f6b',
          700: '#486654',
        },
      },
      fontFamily: {
        display: ['ui-serif', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};
