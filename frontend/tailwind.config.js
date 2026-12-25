import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF3F9',
          100: '#D5E2F1',
          200: '#ACC5E3',
          300: '#7DA4D2',
          400: '#4F7FBC',
          500: '#2E5E9E',
          600: '#1D447B',
          700: '#153461',
          800: '#0F294A',
          900: '#0A1C34',
          950: '#061222',
        },
        gold: {
          50: '#FDF8EE',
          100: '#F9EBD0',
          200: '#F2D49B',
          300: '#E9B963',
          400: '#DF9F37',
          500: '#C88622',
          600: '#A66A17',
          700: '#825014',
          800: '#673F16',
          900: '#553516',
        },
        ivory: '#FAF8F5',
      },
      fontFamily: {
        display: ['"Montserrat"', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 35px -10px rgba(15, 41, 74, 0.10)',
        card: '0 4px 20px -4px rgba(15, 41, 74, 0.08)',
      },
    },
  },
  plugins: [typography],
};
