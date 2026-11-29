import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dient nur als Entwicklungsserver und Build-Werkzeug für React.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Im Entwicklungsbetrieb gehen alle API-Aufrufe an das Spring-Boot-Backend
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  build: {
    // Der fertige Build wird von Spring Boot als statische Dateien ausgeliefert
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // React und Router in eine eigene Datei: Sie ändern sich selten und bleiben im Browser-Cache,
        // auch wenn sich der Anwendungscode ändert. MUI teilt Vite selbst passend zu den Seiten auf.
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
