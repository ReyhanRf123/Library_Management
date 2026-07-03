/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F3A5F',
          50: '#EEF1F6',
          100: '#DCE2ED',
          500: '#33517A',
          600: '#1F3A5F',
          700: '#16293F',
          800: '#0F1C2C',
        },
        secondary: {
          DEFAULT: '#292524',
          50: '#FAFAF9',
          100: '#F5F5F4',
          200: '#E7E5E4',
          300: '#D6D3D1',
          400: '#A8A29E',
          500: '#78716C',
          600: '#57534E',
          700: '#44403C',
          800: '#292524',
          900: '#1C1917',
        },
        accent: {
          DEFAULT: '#3A6242',
          50: '#F0F6F0',
          100: '#DCEBDC',
          500: '#4C7A54',
          600: '#3A6242',
        },
        gold: {
          50: '#FBF4E7',
          100: '#F3E3C2',
          200: '#EAD19C',
          400: '#C99A3D',
          500: '#B8863B',
          600: '#9C6B24',
          700: '#7A5219',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};