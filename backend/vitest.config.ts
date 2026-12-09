
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Solo ejecutamos las pruebas originales de src/tests.
    include: ['src/tests/**/*.test.ts'],

    // Ignoramos expresamente los archivos compilados.
    exclude: ['**/node_modules/**', '**/dist/**'],
  },
})
