 @type {import('next').NextConfig} 
const nextConfig = {
  reactStrictMode true,
  swcMinify true,
}

module.exports = nextConfig/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        amber: {
          50: '#fffbeb',
          500: '#F59E0B',
          600: '#d97706',
        },
        cyan: {
          50: '#ecfeff',
          500: '#06B6D4',
          600: '#0891b2',
        },
      },
    },
  },
  plugins: [],
}