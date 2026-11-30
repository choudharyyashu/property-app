/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Nohemi-Regular"],
        nohemi: ["Nohemi-Regular"],
        "nohemi-regular": ["Nohemi-Regular"],
        "nohemi-medium": ["Nohemi-Medium"],
        "nohemi-semibold": ["Nohemi-SemiBold"],
        "nohemi-bold": ["Nohemi-Bold"],
      },
      colors: {
        wll: {
          primary: '#1765F5',
          secondary: '#3B82F6',
          lightBlue: '#EFF6FF',
          white: '#FFFFFF',
          text: '#142544',
          subtext: '#64748B',
          border: '#DCE6F5',
          card: '#F8FAFF',
          hover: '#E8F1FF',
        },
        navy: {
          DEFAULT: '#142544',
          dark: '#0D172A',
          light: '#1E293B',
        },
        brand: {
          blue: '#1765F5',
          blueSecondary: '#3B82F6',
          sky: '#1765F5',
          skyLight: '#EFF6FF',
          skySoft: '#F8FAFF',
          border: '#DCE6F5',
          orange: '#E67E22',
          amber: '#F59E0B',
          gold: '#FBBF24',
        },
      },
    },
  },
  plugins: [],
};

