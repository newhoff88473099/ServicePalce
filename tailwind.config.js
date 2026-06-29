/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2E6B5E',
        primaryDark: '#1F4A40',
        accent: '#E8833A',
        accentSoft: '#FDEBDD',
        bg: '#F5F6F4',
        card: '#FFFFFF',
        textPrimary: '#1A1A1A',
        textMuted: '#8A8F8C',
        success: '#3DBE78',
        danger: '#E5484D',
        border: '#ECEEEC',
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '20px',
      },
    },
  },
  plugins: [],
};
