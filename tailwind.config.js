/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Theme colors using CSS variables
        'primary': 'var(--color-primary)',
        'secondary': 'var(--color-secondary)',
        'tertiary': 'var(--color-tertiary)',
        
        // Color palette
        'black': {
          50: 'var(--black-50)',
          100: 'var(--black-100)',
          200: 'var(--black-200)',
          300: 'var(--black-300)',
          400: 'var(--black-400)',
          500: 'var(--black-500)',
          600: 'var(--black-600)',
          700: 'var(--black-700)',
          800: 'var(--black-800)',
          900: 'var(--black-900)',
          950: 'var(--black-950)',
        },
        
        // Legacy colors for backward compatibility
        'silver': 'var(--silver)',
        'dark-bg': 'var(--dark-bg)',
      },
      backgroundImage: {
        'gradient-theme': 'var(--gradient)',
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px var(--color-primary), 0 0 10px var(--color-primary), 0 0 15px var(--color-primary)' },
          '100%': { boxShadow: '0 0 10px var(--color-primary), 0 0 20px var(--color-primary), 0 0 30px var(--color-primary)' },
        }
      }
    },
  },
  plugins: [],
}