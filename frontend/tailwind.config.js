/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './src/app/**/*.{js,jsx}',
    './src/components/**/*.{js,jsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1280px' },
    },
    extend: {
      colors: {
        // ─── Primary: Sage / Olive ────────────────────────
        sage: {
          50:  '#f4f6f1',
          100: '#e6ebdf',
          200: '#cdd7be',
          300: '#a9b993',
          400: '#8a9b7a',
          500: '#6f8265',
          600: '#556b50',
          700: '#42533f',
          800: '#3e4f3a',
          900: '#2c3a2a',
        },
        // ─── Surface: Cream / Sand ────────────────────────
        cream: {
          50:  '#fdfaf3',
          100: '#f9f4e8',
          200: '#f5f0e6',
          300: '#ebe4d3',
          400: '#ddd3bf',
          500: '#c9bda3',
        },
        // ─── Accent: Blush / Peach ────────────────────────
        blush: {
          100: '#fbe9df',
          200: '#f7d5c2',
          300: '#f4d6c5',
          400: '#e8b8a3',
          500: '#d99a82',
        },
        // ─── Charcoal: pill CTAs and ink ──────────────────
        ink: {
          50:  '#f7f7f7',
          500: '#3a3a3a',
          700: '#222222',
          900: '#0f0f0f',
        },
        // shadcn semantic tokens (mapped to our palette)
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        xl:  '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
        pill: '9999px',
      },
      fontFamily: {
        display: ['var(--font-cormorant)', 'Georgia', 'serif'],
        serif:   ['var(--font-dm-serif)', 'serif'],
        sans:    ['var(--font-dm-sans)', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(60, 50, 40, 0.06)',
        card: '0 10px 30px rgba(60, 50, 40, 0.08)',
        lift: '0 20px 50px rgba(60, 50, 40, 0.12)',
        pill: '0 8px 24px rgba(15, 15, 15, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%':   { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
