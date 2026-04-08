export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08111f',
        steel: '#314158',
        mist: '#edf2f7',
        sand: '#d5b58f',
        ember: '#b14d2f',
      },
      fontFamily: {
        display: ['"Sora"', 'sans-serif'],
        body: ['"Manrope"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 60px rgba(8, 17, 31, 0.08)',
      },
      backgroundImage: {
        'hero-grid': 'radial-gradient(circle at top left, rgba(213,181,143,0.24), transparent 28%), radial-gradient(circle at bottom right, rgba(49,65,88,0.18), transparent 32%)',
      },
    },
  },
  plugins: [],
};
