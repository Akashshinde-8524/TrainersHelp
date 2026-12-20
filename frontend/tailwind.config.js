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
        // Theme-reactive Portal Palette (Light Lavender/White <-> Dark Obsidian Purple)
        dark: {
          bg: 'rgb(var(--th-bg) / <alpha-value>)',
          secondary: 'rgb(var(--th-secondary) / <alpha-value>)',
          surface: 'rgb(var(--th-surface) / <alpha-value>)',
          elevated: 'rgb(var(--th-elevated) / <alpha-value>)',
          card: 'rgb(var(--th-surface) / <alpha-value>)',
          cardHover: 'rgb(var(--th-card-hover) / <alpha-value>)',
          border: 'rgb(var(--th-border) / <alpha-value>)',
          input: 'rgb(var(--th-input) / <alpha-value>)',
          text: 'rgb(var(--th-text) / <alpha-value>)',
          muted: 'rgb(var(--th-muted) / <alpha-value>)',
          tint: 'var(--th-hover-tint)',
        },
        // Primary Brand Accent (Royal Purple in Light, Electric Lavender-Violet in Dark)
        lime: {
          DEFAULT: 'rgb(var(--th-accent) / <alpha-value>)',
          hover: 'rgb(var(--th-accent-hover) / <alpha-value>)',
          muted: 'rgb(var(--th-accent-muted) / <alpha-value>)',
          fg: 'rgb(var(--th-accent-fg) / <alpha-value>)',
          dim: 'var(--th-accent-dim)',
          glow: 'var(--th-accent-glow)',
        },
        accent: {
          orange: 'rgb(var(--th-orange) / <alpha-value>)',
          orangeDim: 'rgba(241, 91, 58, 0.14)',
          purple: '#A855F7',
          purpleDim: 'rgba(168, 85, 247, 0.14)',
          cyan: '#06B6D4',
          cyanDim: 'rgba(6, 182, 212, 0.14)',
          blue: '#3B82F6',
          blueDim: 'rgba(59, 130, 246, 0.14)',
          emerald: '#10B981',
          emeraldDim: 'rgba(16, 185, 129, 0.14)',
          red: '#EF4444',
          redDim: 'rgba(239, 68, 68, 0.14)',
        },
        // Fixed Public Marketing Website Palette (Unaffected by Portal Theme Toggle)
        brand: {
          purple: '#542A91',
          purpleDark: '#28134B',
          purpleDeep: '#1E0E39',
          purpleLight: '#7142BA',
          purpleTint: '#EEEAF6',
          teal: '#0D9488',
          tealDim: '#E6F7F5',
          orange: '#F15B3A',
          orangeHover: '#D94A2A',
          surface: '#F7F6FA',
          border: '#E5E0EE',
          ink: '#161224',
          muted: '#5A5570',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      boxShadow: {
        'lime-glow': '0 4px 18px -3px var(--th-accent-glow)',
        'card': 'var(--th-shadow-card)',
        'elevated': '0 14px 32px -6px rgba(15, 10, 30, 0.35)',
        'brand-card': '0 10px 30px -6px rgba(40, 19, 75, 0.12)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-up-hero': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-5px)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        'fade-up-hero': 'fade-up-hero 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 0.18s ease-out both',
        'slide-down': 'slide-down 0.2s cubic-bezier(0.22, 1, 0.36, 1) both',
        'float-slow': 'float-slow 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
