import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](framer-motion|gsap)/,
            },
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router-dom|@tanstack\/react-query)/,
            },
          ],
        },
      },
    },
  },
})
