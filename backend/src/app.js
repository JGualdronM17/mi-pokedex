// ============================================================================
//  CAPA DE APLICACIÓN - app.js
//  ---------------------------------------------------------------------------
//  Configura y ensambla la instancia de Express: middlewares globales
//  (CORS, JSON, logging), monta las rutas del API y define los manejadores
//  finales (404 y error global). El arranque del servidor vive en server.js.
// ============================================================================

import express from 'express';
import cors from 'cors';
import config from './config/env.js';
import pokemonRoutes from './routes/pokemon.routes.js';

// Instancia única de la aplicación Express.
const app = express();

// ---------------------------------------------------------------------------
//  MIDDLEWARES GLOBALES
// ---------------------------------------------------------------------------

// CORS: solo el origen del frontend (Vite) podrá consumir este proxy.
// En producción este origen se configura vía variable de entorno.
app.use(
  cors({
    origin: config.frontendOrigin,
    methods: ['GET'],            // Solo lectura: el proxy no expone escritura.
    allowedHeaders: ['Content-Type', 'Accept'],
  }),
);

// Parseo automático de cuerpos JSON (aunque este proxy solo consume GET).
app.use(express.json({ limit: '100kb' }));

// Logger mínimo de peticiones: método + ruta + status + duración (ms).
// Útil en desarrollo para validar que el frontend siempre pase por aquí.
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    /* eslint-disable no-console */
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
    /* eslint-enable no-console */
  });
  next();
});

// ---------------------------------------------------------------------------
//  RUTAS
// ---------------------------------------------------------------------------

// Endpoint de salud: útil para monitoreo y para "probar" que el proxy vive.
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'pokedex-jg-backend',
    status: 'up',
    timestamp: new Date().toISOString(),
  });
});

// Montaje del API Gateway: todas las rutas de Pokémon viven bajo /api.
app.use('/api', pokemonRoutes);

// ---------------------------------------------------------------------------
//  MANEJO FINAL DE ERRORES Y 404
// ---------------------------------------------------------------------------

// 404: cualquier ruta no definida recibe una respuesta JSON uniforme.
app.use((_req, res) => {
  res.status(404).json({
    ok: false,
    error: { message: 'Ruta no encontrada en la Pokedex JG.', type: 'NOT_FOUND' },
  });
});

// Manejador global de errores: cualquier error que escale hasta aquí se
// convierte en un 500 controlado, sin filtrar detalles internos al cliente.
// Express reconoce middleware de error por tener exactamente 4 parámetros.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  /* eslint-disable no-console */
  console.error('Error global no capturado:', err);
  /* eslint-enable no-console */
  res.status(500).json({
    ok: false,
    error: { message: 'Ocurrió un error interno en el servidor.', type: 'UNKNOWN' },
  });
});

export default app;