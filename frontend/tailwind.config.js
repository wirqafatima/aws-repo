/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        editorial: {
          bg: '#faf9f6',
          paper: '#ffffff',
          ink: '#0f172a',
          muted: '#64748b',
          border: '#e2e8f0',
          accent: '#2563eb',
          accentHover: '#1d4ed8',
        },
      },
    },
  },
  plugins: [],
};

