/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        mat: '#1747b5',   // tatami blue
        belt: '#d7263d',  // black-belt red bar
        gold: '#f2b705',  // possessive highlight
        ink: '#10131a',
        paper: '#ffffff',
        night: '#0c1018',
      },
      fontFamily: { sans: ['Commissioner', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
