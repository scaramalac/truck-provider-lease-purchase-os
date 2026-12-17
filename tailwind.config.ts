import type { Config } from 'tailwindcss';

const variableColor = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: variableColor('--color-border'),
        background: variableColor('--color-background'),
        foreground: variableColor('--color-foreground'),
        muted: variableColor('--color-muted'),
        card: variableColor('--color-card'),
        panel: variableColor('--color-panel'),
        primary: variableColor('--color-primary'),
        danger: variableColor('--color-danger'),
        warning: variableColor('--color-warning'),
        success: variableColor('--color-success'),
        violet: variableColor('--color-violet'),
        cyan: variableColor('--color-cyan'),
        amber: variableColor('--color-amber'),
        rose: variableColor('--color-rose'),
        navy: {
          950: '#020617',
          900: '#0F172A',
          800: '#172554'
        }
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.05), 0 8px 24px rgb(15 23 42 / 0.05)',
        elevated: '0 18px 50px rgb(15 23 42 / 0.12)',
        glow: '0 0 0 1px rgb(37 99 235 / 0.16), 0 14px 40px rgb(37 99 235 / 0.12)'
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem'
      },
      transitionTimingFunction: {
        premium: 'cubic-bezier(.22,1,.36,1)'
      }
    }
  },
  plugins: []
};
export default config;
