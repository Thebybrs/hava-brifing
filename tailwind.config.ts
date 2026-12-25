import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        efb: {
          bg: '#0A0E14',
          panel: '#111823',
          panel2: '#172131',
          line: '#243246',
          text: '#E6EDF5',
          muted: '#8CA0B8',
          cyan: '#2EC8FF',
          blue: '#5B9DFF',
          green: '#3DDC84',
          amber: '#FFB000',
          red: '#FF4D4D',
          magenta: '#E066FF',
          lime: '#C4D94B',
          white: '#FFFFFF',
        },
      },
      // rem tabanlı: Ayarlar'daki yazı ölçeğiyle birlikte büyür
      fontSize: {
        micro: '0.6875rem',
        label: '0.75rem',
        body: '0.9375rem',
        title: '1.0625rem',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"B612 Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config;
