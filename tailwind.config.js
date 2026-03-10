module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
    './src/app/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif'],
      },
      colors: {
        // Giữ lại màu pink của boilerplate nếu bạn cần dùng đâu đó
        pink: {
          500: '#E4526E',
          600: '#E13F5E',
          700: '#CA3854',
        },
        brand: {
          beige: '#FFF8ED',
          mint: '#7BC6A4',
          mintHover: '#65B08E',
          dark: '#333333',
          gray: '#898989',
        },
      },
    },
  },
  plugins: [],
}
