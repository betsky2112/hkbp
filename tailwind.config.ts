import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1E3A8A',
        crimson: '#7F1D1D',
        gold: '#D97706',
        ivory: '#FFFDF9',
        hkbp: {
          navy: '#1E3A8A',
          deep: '#0F172A',
          royal: '#172554',
          maroon: '#7F1D1D',
          crimson: '#991B1B',
          gold: '#D97706',
          amber: '#F59E0B',
          goldLight: '#FDE68A',
          cream: '#FFFBEB',
          paper: '#F8FAFC',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sacred: '0 18px 42px -14px rgba(15, 23, 42, 0.14)',
        card: '0 8px 24px -8px rgba(30, 58, 138, 0.10)',
      },
    },
  },
  plugins: [],
};

export default config;
