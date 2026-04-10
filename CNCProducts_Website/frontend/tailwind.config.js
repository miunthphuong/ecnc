import themeTokens from './theme/tokens';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: themeTokens.colors.ink,
        steel: themeTokens.colors.steel,
        mist: themeTokens.colors.mist,
        sand: themeTokens.colors.sand,
        ember: themeTokens.colors.ember,
      },
      fontFamily: {
        display: [themeTokens.fonts.display, 'sans-serif'],
        body: [themeTokens.fonts.body, 'sans-serif'],
      },
      boxShadow: {
        card: themeTokens.shadows.card,
      },
      backgroundImage: {
        'hero-grid': 'radial-gradient(circle at top left, rgba(213,181,143,0.24), transparent 28%), radial-gradient(circle at bottom right, rgba(49,65,88,0.18), transparent 32%)',
      },
    },
  },
  plugins: [],
};
