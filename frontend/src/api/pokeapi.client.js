// ============================================================================
//  CLIENTE HTTP DEL FRONTEND - api/pokeapi.client.js
//  ---------------------------------------------------------------------------
//  Único puente entre la UI y el backend propio (proxy Express).
//
//  REGLA DE ORO DE ARQUITECTURA: este frontend JAMÁS llama a la PokeAPI.
//  Todas las requests salen a `/api/*` (relativo), que Vite reenvía al
//  backend y este a pokeapi.co. Aquí centralizamos fetch + manejo de errores
//  para mantener el código limpio y repetible.
// ============================================================================

/**
 * Base de las llamadas API.
 * - Dev:  '/api' (proxy de Vite lo reenvía a http://localhost:4000).
 * - Prod: se puede inyectar una URL absoluta del backend vía VITE_API_BASE.
 */
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/$/, '');

/**
 * Realiza una petición GET al backend y normaliza la respuesta.
 * Quien use esta función recibe directamente `data` o un error legible.
 *
 * @param {string} path - Ruta relativa al backend (ej. "/pokemon/25").
 * @returns {Promise<object>} El campo `data` de la respuesta {ok, data}.
 * @throws {Error} Con mensaje útil si la red falla o el backend responde error.
 */
async function apiGet(path) {
  // fetch a nuestro propio backend (mismo origen en dev gracias al proxy).
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: 'application/json' },
  });

  // Cualquier respuesta no-json (p.ej. un HTML de error del proxy) se detecta.
  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  // Si el backend respondió un error HTTP uniforme ({ok:false, error}):
  if (!response.ok || !json?.ok) {
    const message = json?.error?.message || `Error del servidor (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return json.data;
}

/**
 * MÓDULO DE ENDPOINTS — cada método remoto del backend con sus firmas.
 * Sirve de "contrato" documentado para el resto de la UI.
 */
export const pokeapi = {
  /**
   * Obtiene una página del catálogo (paginación Nivel 3).
   *
   * @param {number} limit  - Pokémon por página (default 20).
   * @param {number} offset - Índice inicial (default 0).
   * @returns {Promise<{total: number, items: Array}>}
   */
  list(limit = 20, offset = 0) {
    return apiGet(`/pokemon?limit=${limit}&offset=${offset}`);
  },

  /**
   * Detalle completo de un Pokémon.
   *
   * @param {number|string} idOrName - ID o nombre.
   * @returns {Promise<object>} Detalle normalizado por el backend.
   */
  detail(idOrName) {
    return apiGet(`/pokemon/${encodeURIComponent(idOrName)}`);
  },

  /**
   * Búsqueda incremental por prefijo (Nivel 3).
   *
   * @param {string} prefix - Prefijo de nombre (mín. 1 carácter).
   * @param {number} limit  - Máximo de resultados (default 100).
   * @returns {Promise<Array>} [{id, name, sprite}] ordenado por id.
   */
  search(prefix, limit = 100) {
    return apiGet(`/search?prefix=${encodeURIComponent(prefix)}&limit=${limit}`);
  },

  /**
   * Lista de tipos disponibles (filtro Nivel 2).
   *
   * @returns {Promise<Array<string>>} Nombres de tipos.
   */
  types() {
    return apiGet('/types');
  },

  /**
   * Pokémon de un tipo (Nivel 2).
   *
   * @param {string} typeName - Tipo "fire", "water", etc.
   * @returns {Promise<Array>} [{id, name, sprite}].
   */
  byType(typeName) {
    return apiGet(`/type/${encodeURIComponent(typeName)}`);
  },

  /**
   * Cadena evolutiva de un Pokémon (Nivel 3).
   *
   * @param {number|string} idOrName - Pokémon base.
   * @returns {Promise<Array>} Etapas [{id, name, sprite, trigger, minLevel}].
   */
  evolutions(idOrName) {
    return apiGet(`/pokemon/${encodeURIComponent(idOrName)}/evolutions`);
  },

  /**
   * Resuelve varios Pokémon a su ficha resumida por IDs (panel de favoritos).
   *
   * @param {string|number[]} ids - CSV "25,6,150" o arreglo de IDs.
   * @returns {Promise<Array>} [{id, name, sprite, spriteShiny}].
   */
  favorites(ids) {
    const csv = Array.isArray(ids) ? ids.join(',') : ids;
    return apiGet(`/favorites?ids=${encodeURIComponent(csv)}`);
  },
};

export default apiGet;