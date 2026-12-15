/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Nila: biru indigo pewarna kain tenun dan batik
        nila: {
          50: '#F3F5FB',
          100: '#E6E9F5',
          200: '#C9D0EA',
          300: '#9AA6D4',
          500: '#4A5DAE',
          600: '#3B4FA0',
          700: '#2A3A7A',
          800: '#1E2A5A',
          900: '#18214A',
          950: '#0F1636',
        },
        // Kunyit: kuning hangat untuk ajakan berdonasi
        kunyit: {
          50: '#FFF9EB',
          100: '#FDF1D6',
          200: '#F9DFA0',
          400: '#F0B73A',
          500: '#E8A317',
          600: '#C98908',
          700: '#9C6A05',
        },
        // Daun: hijau untuk status terverifikasi / tersalurkan
        daun: {
          50: '#EFF8F3',
          100: '#DDF0E6',
          600: '#2F7D5B',
          700: '#236146',
        },
        ink: '#1A1C24',
        kapas: '#F6F7FB',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        prose: '68ch',
      },
    },
  },
  plugins: [],
}
