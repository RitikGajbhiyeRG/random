/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#173F2A',
          50: '#EEF5F0',
          100: '#D5E6DB',
          200: '#ABD0B9',
          300: '#7CB593',
          400: '#4F966D',
          500: '#2E754D',
          600: '#1F5638',
          700: '#173F2A',
          800: '#112E1F',
          900: '#0B1F15',
        },
        cream: {
          DEFAULT: '#F5F3E9',
          50: '#FCFCF8',
          100: '#F5F3E9',
          200: '#EAE5D3',
          300: '#DDD5BA',
        },
        harvest: {
          DEFAULT: '#D99B35',
          50: '#FDF6E7',
          100: '#FAE9C6',
          200: '#F4D490',
          300: '#EBB95A',
          400: '#D99B35',
          500: '#B87D1F',
          600: '#926015',
        },
        charcoal: {
          DEFAULT: '#25332B',
          light: '#4A5B51',
          muted: '#6B7D72',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        serif: ['"Fraunces"', '"Noto Serif Devanagari"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'card': '0 10px 28px -6px rgba(23, 63, 42, 0.14), 0 4px 10px -3px rgba(23, 63, 42, 0.09)',
        'card-hover': '0 20px 42px -10px rgba(23, 63, 42, 0.22), 0 8px 18px -6px rgba(23, 63, 42, 0.13)',
        'nav': '0 8px 26px -6px rgba(23, 63, 42, 0.14), 0 2px 6px -2px rgba(23, 63, 42, 0.06)',
      },
    },
  },
  plugins: [],
}
