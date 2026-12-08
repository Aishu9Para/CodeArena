/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'sans-serif'],
        mono:    ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      colors: {
        primary:   '#6366F1',
        secondary: '#8B5CF6',
        accent:    '#06B6D4',
      },
      borderRadius: {
        card:  '18px',
        btn:   '12px',
        input: '10px',
      },
      animation: {
        'fade-in':    'fadeIn .35s cubic-bezier(.4,0,.2,1) both',
        'scale-in':   'scaleIn .3s cubic-bezier(.34,1.56,.64,1) both',
        'slide-down': 'slideDown .25s cubic-bezier(.4,0,.2,1) both',
        'float':      'float 3s ease-in-out infinite',
        'blob':       'blob 8s ease-in-out infinite',
        'live':       'livePulse 1.5s ease-in-out infinite',
        'spin-slow':  'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:   { from: { opacity: '0', transform: 'scale(.92)' },       to: { opacity: '1', transform: 'scale(1)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        float:     { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        blob: {
          '0%,100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' },
          '50%':     { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%' },
        },
        livePulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.4' } },
      },
      boxShadow: {
        glow:    '0 0 20px rgba(99,102,241,.35)',
        'glow-lg': '0 0 40px rgba(99,102,241,.4)',
      },
      spacing: {},
    },
  },
  // Keep full default Tailwind palette available
  // (so text-slate-400, bg-blue-600, etc. all work)
  plugins: [],
};
