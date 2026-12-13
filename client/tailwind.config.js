/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#02040a',
        abyss: '#060a18',
        slateDark: '#0a1024',
        cyanAurora: '#38e8ff',
        electricBlue: '#0072ff',
        silverLight: '#ffffff',
        silverMid: '#cbd5e1',
        silverDim: '#94a3b8'
      },
      boxShadow: {
        'cyan-glow': '0 0 28px rgba(56, 232, 255, 0.28)',
        'cyan-strong': '0 0 42px rgba(56, 232, 255, 0.45)',
        'luxury-card': '0 20px 50px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
      }
    }
  },
  plugins: []
};
