// ============================================================================
//  CAPA DE CONFIGURACION - env.js
//  ---------------------------------------------------------------------------
//  Modulo encargado de centralizar la lectura de las variables de entorno.
//  Cualquier otra capa del backend importa estas constantes en lugar de
//  acceder directamente a `process.env`, manteniendo una unica fuente de
//  verdad y facilitando las pruebas (se pueden inyectar valores falsos).
// ============================================================================

import dotenv from 'dotenv';

// Carga las variables definidas en el archivo `.env` (si existe) hacia
// `process.env`. Si no existe, usa los valores por defecto de abajo.
// `dotenv.config()` es idempotente y no lanza errores si falta el archivo.
dotenv.config();

/**
 * Configuración global de la aplicación.
 *
 * @typedef {Object} AppConfig
 * @property {number} port              - Puerto HTTP del servidor Express.
 * @property {string} pokeApiBaseUrl    - URL base de la PokeAPI v2.
 * @property {string} frontendOrigin    - Origen permitido por CORS (frontend Vite).
 * @property {number} requestTimeoutMs  - Timeout de cada request al proveedor.
 * @property {number} catalogTtlMs      - Tiempo de vida (ms) del catálogo en caché.
 * @property {number} maxRetries        - Reintentos ante fallos transitorios.
 */
const config = {
  // Puerto del servidor. Si el entorno no trae PORT, se usa 4000.
  port: Number(process.env.PORT) || 4000,

  // Base de la PokeAPI (pública, sin API key).
  pokeApiBaseUrl: process.env.POKEAPI_BASE_URL || 'https://pokeapi.co/api/v2',

  // Origen desde el cual se servirá el frontend en desarrollo (CORS).
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',

  // Timeout por request al proveedor externo (10 segundos).
  requestTimeoutMs: 10_000,

  // ID máximo de ESPECIE BASE en el Dex nacional (Gen 1-9 = 1..1025).
  // La PokeAPI asigna IDs >= 10001 a las VARIANTES (Megas, Gigantamax y
  // formas regionales tipo Alola/Galar). Filtramos por debajo de este tope
  // para mostrar solo especies y sus evoluciones, sin ruido de variantes.
  // Si sale una nueva generación, basta subir este número.
  pokemonMaxId: Number(process.env.POKEMON_MAX_ID) || 1025,

  // El catálogo completo (ids + nombres) se cachea 10 minutos en memoria.
  catalogTtlMs: 10 * 60 * 1_000,

  // Reintentos máximos para errores transitorios (5xx / red).
  maxRetries: 2,
};

// `freeze` impide que cualquier otra capa mute accidentalmente la config.
export default Object.freeze(config);