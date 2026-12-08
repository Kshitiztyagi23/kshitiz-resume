import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // "Fluorescence": indigo field, DAPI-blue for interaction, magenta for data signal
        ink: {
          950: '#0E1222', // page
          900: '#141A2D', // panel
          850: '#192036', // panel header / hover
          800: '#1F2740', // raised
        },
        line: {
          DEFAULT: '#283050',
          strong: '#3A4468',
        },
        fg: {
          DEFAULT: '#E6E9F5',
          muted: '#BAC1DC',
          dim: '#9CA5C7',
        },
        // Set per section from lib/site.ts `channels`; defaults to DAPI blue in app/globals.css
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          dim: 'rgb(var(--accent-dim) / <alpha-value>)',
        },
        // Syntax-style accents, used only for values inside terminal blocks
        syn: {
          str: '#8EDBA9',
          num: '#F27BB8',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: '2px',
        DEFAULT: '3px',
        md: '4px',
      },
      maxWidth: {
        frame: '1200px',
      },
    },
  },
  plugins: [],
}
export default config
