/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      colors: {
        clinical: {
          50: '#f4f8fb',
          100: '#e6eff7',
          200: '#c7dcec',
          500: '#1f6feb',
          600: '#1856bd',
          700: '#13449a',
          900: '#102a56'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.06)'
      }
    }
  },
  plugins: []
};
