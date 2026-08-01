/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#030712',
          panel: '#0b1120',
          surface: '#111827',
          border: '#1e293b',
          accent: '#06b6d4',
          primary: '#22d3ee',
          magenta: '#f472b6',
          violet: '#a78bfa',
          amber: '#fbbf24',
          green: '#34d399',
          red: '#f87171',
          text: '#e2e8f0',
          muted: '#64748b',
        },
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'ui-sans-serif', 'system-ui'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'neon-cyan': '0 0 12px rgba(34, 211, 238, 0.35), inset 0 0 12px rgba(34, 211, 238, 0.06)',
        'neon-cyan-xs': '0 0 4px rgba(34, 211, 238, 0.12)',
        'neon-cyan-sm': '0 0 8px rgba(34, 211, 238, 0.18), inset 0 0 8px rgba(34, 211, 238, 0.04)',
        'neon-cyan-md': '0 0 12px rgba(34, 211, 238, 0.28), inset 0 0 10px rgba(34, 211, 238, 0.06)',
        'neon-cyan-lg': '0 0 16px rgba(34, 211, 238, 0.38), inset 0 0 14px rgba(34, 211, 238, 0.08)',
        'neon-cyan-xl': '0 0 24px rgba(34, 211, 238, 0.5), inset 0 0 18px rgba(34, 211, 238, 0.12)',
        'neon-magenta': '0 0 14px rgba(244, 114, 182, 0.28)',
        'neon-violet': '0 0 14px rgba(167, 139, 250, 0.28)',
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(to right, rgba(34, 211, 238, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.05) 1px, transparent 1px)',
        'radial-cyber':
          'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(34, 211, 238, 0.15), transparent 60%)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '160': '40rem',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 6s linear infinite',
        'flicker': 'flicker 3s infinite',
      },
      keyframes: {
        scanline: {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '0% 100%' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '45%': { opacity: '0.97' },
          '50%': { opacity: '0.90' },
          '55%': { opacity: '0.97' },
        },
      },
    },
  },
  plugins: [],
};
