/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        google: {
          blue: {
            DEFAULT: '#1a73e8',
            hover: '#1557b0',
            light: '#e8f0fe',
            dark: '#8ab4f8',
          },
          green: {
            DEFAULT: '#0f9d58',
            hover: '#0b8043',
            light: '#e6f4ea',
            dark: '#81c995',
          },
          yellow: {
            DEFAULT: '#f4b400',
            hover: '#c69100',
            light: '#fef7e0',
            dark: '#fdd663',
          },
          red: {
            DEFAULT: '#db4437',
            hover: '#b0352a',
            light: '#fce8e6',
            dark: '#f28b82',
          },
        },
        navy: {
          50: '#f1f5f9',
          100: '#e2e8f0',
          200: '#cbd5e1',
          300: '#94a3b8',
          400: '#64748b',
          500: '#475569',
          600: '#334155',
          700: '#1e293b',
          800: '#0f172a',
          900: '#0b0f19',
          950: '#030712',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Google Sans', 'Roboto', 'sans-serif'],
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 2s infinite ease-in-out',
        'float': 'float 4s infinite ease-in-out',
        'wave': 'wave 1.2s infinite ease-in-out',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'glow': 'glow 2s infinite ease-in-out',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: 0.6, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(26, 115, 232, 0.2)' },
          '50%': { boxShadow: '0 0 15px rgba(26, 115, 232, 0.6)' },
        }
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      }
    },
  },
  plugins: [],
}
