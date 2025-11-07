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
        // Dark theme (minimalist dark)
        dark: {
          bg: '#0a0a0a',
          panel: '#121212',
          border: '#1f1f1f',
          hover: '#1a1a1a',
          text: {
            primary: '#e5e5e5',
            secondary: '#a0a0a0',
            muted: '#666666',
          },
          accent: {
            primary: '#00ffff',
            secondary: '#ff00ff',
            success: '#00ff88',
            warning: '#ffaa00',
            error: '#ff3366',
          }
        },
        // Light theme (clean light)
        light: {
          bg: '#ffffff',
          panel: '#f8f8f8',
          border: '#e5e5e5',
          hover: '#f0f0f0',
          text: {
            primary: '#1a1a1a',
            secondary: '#666666',
            muted: '#999999',
          },
          accent: {
            primary: '#0066ff',
            secondary: '#9933ff',
            success: '#00cc66',
            warning: '#ff9900',
            error: '#ff3333',
          }
        },
        // Node complexity colors
        complexity: {
          low: '#00ff88',
          medium: '#ffaa00',
          high: '#ff6600',
          critical: '#ff3366',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-in',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
