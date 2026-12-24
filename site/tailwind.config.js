/* eslint-disable no-undef */
const token = (name) => `var(--dgr-${name})`;

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './docs/**/*.{md,mdx}'],
  theme: {
    extend: {
      // every color is a CSS variable, so light and dark come from one place
      colors: {
        page: token('page'),
        surface: token('surface'),
        sunken: token('sunken'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        'line-strong': token('line-strong'),
        accent: token('accent'),
        'accent-soft': token('accent-soft'),
        teal: token('teal'),
        amber: token('amber'),
        rose: token('rose'),
      },
      fontFamily: {
        sans: 'var(--ifm-font-family-base)',
        mono: 'var(--ifm-font-family-monospace)',
      },
    },
  },
  plugins: [],
};
