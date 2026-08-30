/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#08090B',
          soft: '#0D0F12',
          surface: '#131619',
          surface2: '#1B1F24',
          line: '#262B31',
        },
        mint: {
          DEFAULT: '#2FD866',
          dim: '#1CA84C',
          glow: '#7CFFA6',
        },
        signal: {
          cyan: '#3DD9EB',
          amber: '#F5B841',
          red: '#FF5C5C',
        },
        paper: {
          DEFAULT: '#F3F5F4',
          muted: '#9AA3A0',
          faint: '#5C6663',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
