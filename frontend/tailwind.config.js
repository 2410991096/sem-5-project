/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FBF6EE',
        card: '#FFFFFF',
        line: '#EFE6D8',
        accent: {
          DEFAULT: '#F2501F',
          hover: '#dc4417',
          light: '#fdeee8',
        },
        ink: '#1A1A1A',
        muted: '#8A8A8A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        logo: ['Fraunces', 'serif'],
      },
      borderRadius: {
        card: '12px',
        button: '8px',
        search: '9999px',
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(26, 26, 26, 0.05)',
        card: '0 2px 8px -2px rgba(26, 26, 26, 0.04)',
      }
    },
  },
  plugins: [],
};
