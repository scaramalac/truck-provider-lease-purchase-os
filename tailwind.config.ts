import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: '#d9e2ec',
        background: '#f6f8fb',
        foreground: '#17202a',
        muted: '#667085',
        card: '#ffffff',
        primary: '#155eef',
        danger: '#d92d20',
        warning: '#b54708',
        success: '#067647'
      }
    }
  },
  plugins: []
};
export default config;
