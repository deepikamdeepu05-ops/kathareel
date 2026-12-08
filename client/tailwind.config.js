/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FDF8F0',
        beige: '#F5EAD8',
        'warm-sand': '#EAD8BE',
        'deep-purple': '#3B1D5E',
        'royal-plum': '#522882',
        'folk-brown': '#5C3317',
        'saffron': '#EA580C',
        'marigold': '#F59E0B',
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Noto Sans Kannada"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
