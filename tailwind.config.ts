import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A0A0A',
        navy: '#0A2540',
        electric: '#1E6FFF',
        softblue: '#7FB3FF',
        forest: '#0B3D2E',
        emerald: '#16C784',
        mint: '#A8E6CF',
        paper: '#F7F9FC',
        muted: '#6B7280',
      },
      fontFamily: {
        sans: ['var(--font-space-grotesk)', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
