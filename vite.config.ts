import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' lets the site run from any GitHub Pages sub-path without a domain.
export default defineConfig({
  plugins: [react()],
  base: './',
})
