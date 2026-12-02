
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Plugins que utiliza nuestro frontend.
  plugins: [
    react(),
    tailwindcss(),
  ],

  // Configuración del servidor de desarrollo.
  server: {
    // Redirige las peticiones que empiezan por /api
    // desde Vite hacia nuestro backend Express.
    proxy: {
      '/api': {
        target: 'http://localhost:3000',

        // Cambia el origen de la petición al servidor destino.
        changeOrigin: true,
      },
    },
  },
})
