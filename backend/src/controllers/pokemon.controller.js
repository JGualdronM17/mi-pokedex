// ============================================================================
//  CAPA DE CONTROLADORES - pokemon.controller.js
//  ---------------------------------------------------------------------------
//  Responden a las peticiones HTTP: leen/validan parámetros, delegan la
//  lógica al servicio y traducen los errores a códigos de estado HTTP
//  correctos. NUNCA tocan la red directamente: solo orquestan.
// ============================================================================

import {
  getCatalog,
  getDetail,
  getEvolutionChain,
  getFavoritesByIds,
  getList,
  getListByType,
  getTypes,
  searchByName,
} from '../services/pokeapi.service.js';
import { HttpClientError, HTTP_ERROR_TYPES } from '../utils/http-client.js';

// ---------------------------------------------------------------------------
//  HELPERS PRIVADOS DEL CONTROLADOR
// ---------------------------------------------------------------------------

/**
 * Mapea un error de la capa HTTP a un código de estado HTTP estándar.
 * Convierte el "error a cero" exigido: ninguna excepción escapa sin status.
 *
 * @param {unknown} error - Error capturado en el try/catch.
 * @returns {{ status: number, payload: object }} Respuesta preparada.
 */
function mapErrorToHttp(error) {
  // Error conocido de nuestra capa HTTP: mapeo directo.
  if (error instanceof HttpClientError) {
    switch (error.type) {
      case HTTP_ERROR_TYPES.NOT_FOUND:
        // El recurso no existe: 404 Not Found.
        return { status: 404, payload: { message: error.message, type: error.type } };
      case HTTP_ERROR_TYPES.TIMEOUT:
        // El proveedor no respondió a tiempo: 504 Gateway Timeout.
        return { status: 504, payload: { message: error.message, type: error.type } };
      case HTTP_ERROR_TYPES.SERVER_ERROR:
      case HTTP_ERROR_TYPES.NETWORK:
      case HTTP_ERROR_TYPES.PARSE:
        // El proveedor falló o mintió en su respuesta: 502 Bad Gateway.
        return { status: 502, payload: { message: error.message, type: error.type } };
      case HTTP_ERROR_TYPES.CLIENT_ERROR:
      default:
        // Petición mala hacia el proveedor: 400 Bad Request.
        return { status: 400, payload: { message: error.message, type: error.type } };
    }
  }

  // Error desconocido: nunca exponemos el stack interno. Log + 500 genérico.
  /* eslint-disable no-console */
  console.error('Error inesperado en el backend:', error);
  /* eslint-enable no-console */
  return {
    status: 500,
    payload: { message: 'Ocurrió un error interno en el servidor.', type: 'UNKNOWN' },
  };
}

// ---------------------------------------------------------------------------
//  HANDLERS DE RUTAS
// ---------------------------------------------------------------------------

/**
 * GET /api/pokemon?limit=20&offset=0
 * Paginación del catálogo para el grid principal.
 *
 * @param {object} req - Request de Express (contiene `query`).
 * @param {object} res - Response de Express.
 */
export async function getPokemonList(req, res) {
  try {
    // Parámetros de paginación del frontend (con validación de tipo numérico).
    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;

    const { total, items } = await getList(limit, offset);

    // Respuesta uniforme: { ok, data } para éxito.
    return res.status(200).json({ ok: true, data: { total, items } });
  } catch (error) {
    // Cualquier fallo se traduce a un status HTTP correcto "a cero".
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/pokemon/:idOrName
 * Detalle completo de un Pokémon por ID o nombre.
 *
 * @param {object} req - Request de Express (contiene `params`).
 * @param {object} res - Response de Express.
 */
export async function getPokemonDetail(req, res) {
  try {
    // Validación previa: el parámetro debe existir.
    const idOrName = (req.params.idOrName || '').trim();
    if (!idOrName) {
      return res.status(400).json({
        ok: false,
        error: { message: 'Debes indicar el ID o nombre del Pokémon.', type: 'BAD_REQUEST' },
      });
    }

    const detail = await getDetail(idOrName);
    return res.status(200).json({ ok: true, data: detail });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/search?prefix=p&limit=100
 * Búsqueda incremental por prefijo (Nivel 3 - debounce en el frontend).
 *
 * @param {object} req - Request de Express (contiene `query`).
 * @param {object} res - Response de Express.
 */
export async function searchPokemon(req, res) {
  try {
    const prefix = (req.query.prefix || '').trim();
    const limit = Number(req.query.limit) || 100;

    const results = await searchByName(prefix, limit);
    return res.status(200).json({ ok: true, data: results });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/favorites?ids=25,6,150
 * Resuelve los Pokémon favoritos (ids) a su ficha resumida (Nivel 3).
 *
 * @param {object} req - Request de Express (contiene `query`).
 * @param {object} res - Response de Express.
 */
export async function getPokemonFavorites(req, res) {
  try {
    const ids = req.query.ids;

    // Caso borde: sin ids, devolvemos lista vacía (no es un error).
    if (!ids) {
      return res.status(200).json({ ok: true, data: [] });
    }

    const items = await getFavoritesByIds(ids);
    return res.status(200).json({ ok: true, data: items });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/types
 * Lista ordenada de tipos disponibles para el filtro.
 *
 * @param {object} req - Request de Express.
 * @param {object} res - Response de Express.
 */
export async function getPokemonTypes(req, res) {
  try {
    const types = await getTypes();
    return res.status(200).json({ ok: true, data: types });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/type/:typeName
 * Pokémon pertenecientes a un tipo (Nivel 2 - filtro por tipo).
 *
 * @param {object} req - Request de Express (contiene `params`).
 * @param {object} res - Response de Express.
 */
export async function getPokemonsByType(req, res) {
  try {
    const typeName = (req.params.typeName || '').trim().toLowerCase();
    if (!typeName) {
      return res.status(400).json({
        ok: false,
        error: { message: 'Debes indicar un tipo.', type: 'BAD_REQUEST' },
      });
    }

    const items = await getListByType(typeName);
    return res.status(200).json({ ok: true, data: items });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

/**
 * GET /api/pokemon/:idOrName/evolutions
 * Cadena evolutiva completa de un Pokémon (Nivel 3).
 *
 * @param {object} req - Request de Express (contiene `params`).
 * @param {object} res - Response de Express.
 */
export async function getPokemonEvolutions(req, res) {
  try {
    const idOrName = (req.params.idOrName || '').trim();
    if (!idOrName) {
      return res.status(400).json({
        ok: false,
        error: { message: 'Debes indicar el ID o nombre del Pokémon.', type: 'BAD_REQUEST' },
      });
    }

    const chain = await getEvolutionChain(idOrName);
    return res.status(200).json({ ok: true, data: chain });
  } catch (error) {
    const { status, payload } = mapErrorToHttp(error);
    return res.status(status).json({ ok: false, error: payload });
  }
}

// Mapa de rutas -> handler, usado para registro central (seguridad de rutas).
export const pokemonController = {
  getPokemonList,
  getPokemonDetail,
  searchPokemon,
  getPokemonTypes,
  getPokemonsByType,
  getPokemonEvolutions,
  getPokemonFavorites,
  // `getCatalog` se expone aquí solo para respaldo/futuro, no como ruta.
  getCatalog,
};