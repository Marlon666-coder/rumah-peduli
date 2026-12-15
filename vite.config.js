import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

/**
 * Nama repository GitHub. Website akan tersedia di
 * https://USERNAME.github.io/rumah-peduli/
 *
 * Jika nama repository berbeda, ubah konstanta ini ATAU set environment
 * variable VITE_BASE_PATH (workflow GitHub Actions mengisinya otomatis
 * dari nama repository).
 */
const REPO_NAME = 'rumah-peduli'

function normalizeBase(value) {
  if (!value) return '/'
  let base = value.trim()
  if (!base.startsWith('/')) base = `/${base}`
  if (!base.endsWith('/')) base = `${base}/`
  return base
}

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const productionBase = normalizeBase(env.VITE_BASE_PATH || `/${REPO_NAME}/`)

  return {
    // Saat `npm run dev` website dibuka di http://localhost:5173/
    // Saat build/preview, semua asset memakai prefix nama repository.
    base: command === 'build' || isPreview ? productionBase : '/',
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  }
})
