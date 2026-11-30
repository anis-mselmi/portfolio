/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // hover:/group-hover: only on devices with a real pointer, so a finger
  // scrolling across a card doesn't trigger (and stick) its hover effects.
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      // A 90s Macintosh desktop: platinum chrome, white documents, true black.
      colors: {
        desk: '#6b6fb8',
        'desk-2': '#5f63ad',
        platinum: '#dddddd',
        'platinum-2': '#bbbbbb',
        shade: '#888888',
        paper: '#ffffff',
        card: '#ffffff',
        ink: '#000000',
        'ink-soft': '#333333',
        muted: '#666666',
        accent: '#3333aa',
        'accent-deep': '#222288',
        hilite: '#ccccff',
        sticky: '#fff3a0',
      },
      fontFamily: {
        pixel: ['"Pixelify Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Atkinson Hyperlegible"', 'Geneva', 'system-ui', 'sans-serif'],
        mono: ['"Anonymous Pro"', 'Monaco', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        ticker: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        ticker: 'ticker 30s linear infinite',
      },
    },
  },
  plugins: [],
};
