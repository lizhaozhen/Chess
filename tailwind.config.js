/** @type {import('tailwindcss').Config} */

// Each color reads a CSS variable, so switching the theme only swaps the variables (see index.css).
const tokens = [
  'accent', 'accent-light', 'accent-dark', 'ink', 'fg', 'heading', 'muted', 'faint', 'soft',
  'sq-light', 'sq-dark', 'sq-light-label', 'sq-dark-label', 'hl-last', 'hl-select', 'hint',
  'frame-1', 'frame-2', 'frame-3', 'frame-in-1', 'frame-in-2',
];

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: { title: 'var(--title-font)' },
      colors: {
        ...Object.fromEntries(tokens.map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`])),
        // Ready-made see-through colors for cards, chips and borders.
        ...Object.fromEntries(['panel', 'chip', 'chip-strong', 'well', 'line'].map((name) => [name, `var(--${name})`])),
      },
    },
  },
  plugins: [],
};
