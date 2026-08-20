// ============================================================================
//  PUNTO DE ENTRADA DEL BACKEND - server.js
//  ---------------------------------------------------------------------------
//  Arranca el servidor HTTP real (app.listen), escucha señales de apagado
//  elegante y da logs de arranque claros. Se separa de app.js para poder
//  importar la aplicación sin abrir un puerto (pruebas/integración).
// ============================================================================

import app from './app.js';
import config from './config/env.js';

// Crea el servidor HTTP con la app de Express configurada.
const server = app.listen(config.port, () => {
  /* eslint-disable no-console */
  console.log('==================================================');
  console.log('  Pokedex JG - Backend (API Gateway) corriendo');
  console.log(`  http://localhost:${config.port}`);
  console.log(`  Health check: http://localhost:${config.port}/api/health`);
  console.log(`  Proveedor: ${config.pokeApiBaseUrl}`);
  console.log('  Todas las llamadas del frontend pasan por este proxy.');
  console.log('==================================================');
  /* eslint-enable no-console */
});

// --- Apagado elegante (SIGINT = Ctrl+C, SIGTERM = kill desde proceso) -------
// Cierra el listener para nuevos clientes y finaliza el proceso limpio,
// reduciendo conexiones colgadas en entornos de contenedores/CI.
function shutdownGracefully(signal) {
  /* eslint-disable no-console */
  console.log(`\nSeñal ${signal} recibida. Cerrando servidor...`);
  /* eslint-enable no-console */
  server.close(() => {
    /* eslint-disable no-console */
    console.log('Servidor cerrado correctamente.');
    /* eslint-enable no-console */
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdownGracefully('SIGINT'));
process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));