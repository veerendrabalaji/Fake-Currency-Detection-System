/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cream': '#FFF8E7',
        'orange': '#FFB380',
        'orange-dark': '#FF8C5A',
        'orange-light': '#FFD4B8',
      },
      fontFamily: {
        'header': ['Poppins', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
        'button': ['Roboto', 'sans-serif'],
        'special': ['Raleway', 'sans-serif'],
        'stats': ['Montserrat', 'sans-serif'],
        'title': ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
}

