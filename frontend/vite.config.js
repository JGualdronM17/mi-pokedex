// ============================================================================
//  Vite - vite.config.js
//  ---------------------------------------------------------------------------
//  Configuración del servidor de desarrollo de Vite. La pieza clave es el
//  PROXY: todo `/api/*` que pida el frontend se reenvía al backend Express
//  (puerto 4000). Así el navegador cree que habla con el mismo origen y
//  NO existe ningún fetch directo del frontend hacia la PokeAPI.
// ============================================================================

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  server: {
    port: 5173, // Puerto del dev server (el backend usa 4000).

    // Reenvío transparente hacia el backend proxy.
    // Ejemplo: fetch('/api/pokemon/25') -> http://localhost:4000/api/pokemon/25
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true, // Reescribe el Host para el backend.
      },
    },
  },
});