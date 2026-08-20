// ============================================================================
//  CAPA DE SERVICIOS - pokeapi.service.js
//  ---------------------------------------------------------------------------
//  Contiene TODA la lógica de negocio que consume la PokeAPI y normaliza sus
//  respuestas ENORMES y crudas a estructuras compactas y seguras para el
//  frontend. El controller NUNCA ve JSON de la PokeAPI: ve datos ya
//  "digeridos" y fuera de riesgo (mitigación de sobre-exposición de campos).
//
//  También posee una caché simple en memoria (con TTL) para el catálogo
//  completo de Pokémon, lo que hace la búsqueda incremental instantánea.
// ============================================================================

import config from '../config/env.js';
import { httpGet, HttpClientError, HTTP_ERROR_TYPES } from '../utils/http-client.js';

// ---------------------------------------------------------------------------
//  CACHE EN MEMORIA DEL CATÁLOGO
// ---------------------------------------------------------------------------

// Almacén clave-valor del catálogo. `value` guarda el arreglo, `expiresAt`
// el instante de expiración en epoch ms.
let catalogCache = null;
let catalogCacheExpiresAt = 0;

/** Tamaño máximo que pedimos a la PokeAPI para obtener TODO el catálogo. */
const MAX_CATALOG_LIMIT = 100000;

// ---------------------------------------------------------------------------
//  HELPERS PRIVADOS
// ---------------------------------------------------------------------------

/**
 * Extrae el ID numérico final de una URL de recurso de la PokeAPI.
 * Ejemplo: ".../pokemon/25/" -> 25.
 *
 * @param {string} resourceUrl - URL de un recurso de la PokeAPI.
 * @returns {number} ID numérico extraído.
 */
function extractIdFromUrl(resourceUrl) {
  // Recorta la barra final, toma el último segmento y lo convierte a entero.
  const segments = resourceUrl.replace(/\/$/, '').split('/');
  return Number(segments[segments.length - 1]);
}

/**
 * Construye la URL del sprite frontal oficial en GitHub (patrón de PokeAPI).
 * El frontend recibe esta URL desde el BACKEND, nunca construso en el cliente.
 *
 * @param {number} pokemonId - ID nacional del Pokémon.
 * @returns {string} URL absoluta de la imagen squat 96x96.
 */
function buildSpriteUrl(pokemonId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`;
}

/**
 * Construye la URL del sprite SHINY frontal oficial (patrón del repo de
 * sprites: carpeta `shiny/`). Permite que el toggle shiny del frontend
 * funcione también en el grid, sin escalar requests por tarjeta.
 *
 * @param {number} pokemonId - ID nacional del Pokémon.
 * @returns {string} URL absoluta de la imagen shiny 96x96.
 */
function buildShinySpriteUrl(pokemonId) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${pokemonId}.png`;
}

/**
 * Verifica que la caché esté vigente.
 *
 * @returns {boolean} true si hay catálogo y no ha expirado.
 */
function isCatalogCacheValid() {
  return catalogCache !== null && Date.now() < catalogCacheExpiresAt;
}

/**
 * Guarda el catálogo en memoria marcando la expiración.
 *
 * @param {Array<object>} catalog - Arreglo de { id, name, sprite }.
 */
function setCatalogCache(catalog) {
  catalogCache = catalog;
  catalogCacheExpiresAt = Date.now() + config.catalogTtlMs;
}

// ---------------------------------------------------------------------------
//  SERVICIOS PÚBLICOS EXPORTADOS
// ---------------------------------------------------------------------------

/**
 * Obtiene el catálogo COMPLETO de Pokémon {id, name, sprite, spriteShiny}
 * con caché TTL. Se usa como base para la búsqueda incremental (es un solo
 * GET al proveedor cada 10 minutos, en vez de cientos de requests por tecla).
 *
 * @returns {Promise<Array<object>>} [{ id, name, sprite, spriteShiny }] ordenado por id.
 */
export async function getCatalog() {
  // Si ya teníamos el catálogo vigente, ni tocamos la red: respuesta instantánea.
  if (isCatalogCacheValid()) {
    return catalogCache;
  }

  // Una sola petición con limite máximo: la PokeAPI devuelve
  // { results: [{ name, url }], count } sin datos pesados.
  const data = await httpGet(`/pokemon?limit=${MAX_CATALOG_LIMIT}&offset=0`);

  if (!data || !Array.isArray(data.results)) {
    throw new HttpClientError(
      HTTP_ERROR_TYPES.PARSE,
      'La PokeAPI devolvió una lista inesperada.',
    );
  }

  // Normalizamos cada entrada: solo id, name y sprites derivados del id.
  let catalog = data.results.map((entry) => {
    const id = extractIdFromUrl(entry.url);
    return {
      id,
      name: entry.name,
      sprite: buildSpriteUrl(id),
      spriteShiny: buildShinySpriteUrl(id),
    };
  });

  // FILTRO DE VARIANTES (ajuste solicitado): la PokeAPI incluye en su lista
  // decenas de formas decorativas (Megas, Gigantamax, Alola, Galar, Paldea…)
  // con IDs >= 10001. Nosotros conservamos únicamente las ESPECIES BASE del
  // Dex nacional (1..config.pokemonMaxId), que son las que tienen cadenas
  // evolutivas reales; así el catálogo muestra los Pokémon y sus evoluciones
  // sin tantas variantes sueltas.
  catalog = catalog.filter((entry) => entry.id <= config.pokemonMaxId);

  // El proveedor los entrega por defecto ya ordenados por id; lo reafirmamos.
  catalog.sort((a, b) => a.id - b.id);

  // El proveedor los entrega por defecto ya ordenados por id; lo reafirmamos.
  catalog.sort((a, b) => a.id - b.id);

  setCatalogCache(catalog);
  return catalog;
}

/**
 * Página del catálogo para el grid principal (paginación del Nivel 3).
 *
 * @param {number} limit  - Cantidad de resultados por página (default 20).
 * @param {number} offset - Índice inicial (default 0).
 * @returns {Promise<{total: number, items: Array<object>}>}
 */
export async function getList(limit = 20, offset = 0) {
  const catalog = await getCatalog();

  // Recorte seguro de la página solicitada dentro del rango real.
  const safeLimit = Math.max(1, Math.min(Number(limit) || 20, 50));
  const safeOffset = Math.max(0, Number(offset) || 0);
  const page = catalog.slice(safeOffset, safeOffset + safeLimit);

  return {
    total: catalog.length, // Nº total de Pokémon disponibles.
    items: page,
  };
}

/**
 * Devuelve el detalle COMPLETO y normalizado de un Pokémon por ID o nombre.
 * Es la única fuente de verdad para la tarjeta de detalle / comparador.
 *
 * @param {number|string} idOrName - ID numérico o nombre en minúsculas.
 * @returns {Promise<object>} Detalle normalizado.
 */
export async function getDetail(idOrName) {
  const raw = await httpGet(`/pokemon/${encodeURIComponent(String(idOrName).toLowerCase())}`);

  // Extracción defensiva de campos (validación de estructura).
  if (!raw || typeof raw !== 'object' || !raw.id) {
    throw new HttpClientError(
      HTTP_ERROR_TYPES.PARSE,
      'El detalle del Pokémon llegó incompleto desde el proveedor.',
    );
  }

  // Artificial: escapar a lo mejor de la obra oficial para el detalle grande.
  const artwork =
    raw.sprites?.other?.['official-artwork']?.front_default ||
    raw.sprites?.front_default ||
    null;

  return {
    id: raw.id,
    name: raw.name,
    height: raw.height,             // Decímetros (1 = 0.1 m), se formatea en el front.
    weight: raw.weight,             // Hectogramos (1 = 0.1 kg), se formatea en el front.
    baseExperience: raw.base_experience,
    sprites: {
      frontDefault: raw.sprites?.front_default || null,
      frontShiny: raw.sprites?.front_shiny || null,
      artwork,
    },
    // Tipos con su "slot" (orden de importancia).
    types: (raw.types || []).map((entry) => ({
      slot: entry.slot,
      name: entry.type?.name || null,
    })),
    // Stats normalizados: solo nombre y valor base.
    stats: (raw.stats || []).map((entry) => ({
      name: entry.stat?.name || null,
      baseStat: entry.base_stat ?? null,
    })),
    // Habilidades, marcando si son ocultas (para info extra del usuario).
    abilities: (raw.abilities || []).map((entry) => ({
      name: entry.ability?.name || null,
      isHidden: Boolean(entry.is_hidden),
    })),
    // URL de la especie: necesaria para resolver la cadena evolutiva.
    speciesUrl: raw.species?.url || null,
  };
}

/**
 * Búsqueda incremental por PREFIJO sobre el catálogo completo (Nivel 3).
 * Retorna todos los Pokémon cuyo nombre EMPIEZA con `prefix`, ordenados por id.
 *
 * @param {string} prefix - Texto tipeado por el usuario (mín. 1 carácter).
 * @param {number} limit  - Máximo de resultados a devolver.
 * @returns {Promise<Array<object>>} [{ id, name, sprite }] filtrados y ordenados.
 */
export async function searchByName(prefix, limit = 100) {
  const cleanPrefix = String(prefix || '').trim().toLowerCase();

  // Caso borde: sin búsqueda no devolvemos nada (evita listado masivo inútil).
  if (!cleanPrefix) {
    return [];
  }

  const catalog = await getCatalog();

  // Filtro por prefijo + corte a la cantidad solicitada.
  const matches = catalog
    .filter((entry) => entry.name.startsWith(cleanPrefix))
    .slice(0, Math.max(1, Number(limit) || 100));

  return matches;
}

/**
 * Resuelve varios Pokémon por sus IDs usando el catálogo cacheado.
 * Se usa para pintar el panel de FAVORITOS sin escalar requests a PokeAPI.
 *
 * @param {string|Array<number|string>} rawIds - CSV "25,6,150" o arreglo.
 * @returns {Promise<Array<object>>} [{ id, name, sprite, spriteShiny }].
 */
export async function getFavoritesByIds(rawIds) {
  const catalog = await getCatalog();

  // Normaliza la entrada a un arreglo de números válidos (seguridad).
  const ids = Array.isArray(rawIds)
    ? rawIds
    : String(rawIds || '')
        .split(',')
        .map((part) => Number.parseInt(part, 10))
        .filter((n) => Number.isInteger(n) && n > 0);

  // Mapa rápido id -> catálogo para O(1) por consulta.
  const byId = new Map(catalog.map((entry) => [entry.id, entry]));

  // Solo devolvemos los que existen en el catálogo (IDs inválidos se omiten).
  return ids
    .map((id) => byId.get(id))
    .filter((entry) => Boolean(entry));
}

/**
 * Lista de TODOS los tipos de Pokémon disponibles (para el filtro de tipos).
 *
 * @returns {Promise<Array<string>>} Nombres de tipos ordenados alfabéticamente.
 */
export async function getTypes() {
  const data = await httpGet('/type');

  if (!data || !Array.isArray(data.results)) {
    throw new HttpClientError(
      HTTP_ERROR_TYPES.PARSE,
      'La lista de tipos llegó inválida desde el proveedor.',
    );
  }

  // Solo interesa el nombre; excluimos tipos "especiales" irrelevantes para UI.
  const excluded = new Set(['unknown', 'stellar']);
  return data.results
    .map((t) => t.name)
    .filter((name) => !excluded.has(name))
    .sort();
}

/**
 * Devuelve los Pokémon que pertenecen a un tipo dado, normalizados como
 * { id, name, sprite } (Nivel 2: filtrar por tipo).
 *
 * @param {string} typeName - Tipo a consultar (fire, water, grass...).
 * @returns {Promise<Array<object>>} [{ id, name, sprite }].
 */
export async function getListByType(typeName) {
  const data = await httpGet(`/type/${encodeURIComponent(String(typeName).toLowerCase())}`);

  if (!data || !Array.isArray(data.pokemon)) {
    throw new HttpClientError(
      HTTP_ERROR_TYPES.PARSE,
      'El tipo consultado devolvió una estructura inesperada.',
    );
  }

  // Normalizamos cada Pokémon del tipo (los nombres vienen con su url).
  const items = data.pokemon.map((entry) => {
    const id = extractIdFromUrl(entry.pokemon?.url || '');
    return {
      id,
      name: entry.pokemon?.name || null,
      sprite: id ? buildSpriteUrl(id) : null,
      spriteShiny: id ? buildShinySpriteUrl(id) : null,
    };
  });

  // Orden estable por id (coherente con el resto del catálogo).
  items.sort((a, b) => a.id - b.id);
  return items;
}

/**
 * Resuelve la CADENA EVOLUTIVA completa de un Pokémon (Nivel 3).
 * Flujo: detail -> species -> evolution_chain -> cadena anidada aplanada.
 *
 * @param {number|string} idOrName - ID o nombre del Pokémon consultado.
 * @returns {Promise<Array<object>>} [{ id, name, sprite, trigger, minLevel }].
 */
export async function getEvolutionChain(idOrName) {
  // Paso 1: detalle normalizado (necesitamos la URL de su especie).
  const detail = await getDetail(idOrName);

  if (!detail.speciesUrl) {
    return []; // Sin especie, no hay cadena que resolver.
  }

  // Paso 2: GET a la especie para obtener la URL de la cadena evolutiva.
  const speciesPath = detail.speciesUrl.replace(config.pokeApiBaseUrl, '');
  const species = await httpGet(speciesPath);

  if (!species?.evolution_chain?.url) {
    return [];
  }

  // Paso 3: GET a la cadena evolutiva completa.
  const chainPath = species.evolution_chain.url.replace(config.pokeApiBaseUrl, '');
  const chain = await httpGet(chainPath);

  if (!chain?.chain) {
    throw new HttpClientError(
      HTTP_ERROR_TYPES.PARSE,
      'La cadena evolutiva llegó incompleta desde el proveedor.',
    );
  }

  // Paso 4: aplanar la estructura anidada (recursión) en un arreglo plano.
  return flattenEvolution(chain.chain, null, 0);
}

/**
 * Recorre recursivamente la cadena evolutiva anidada de la PokeAPI y la
 * aplana en un arreglo de etapas con la info de la transición.
 *
 * La estructura de la PokeAPI es: { species, evolves_to: [nodo, nodo...] }.
 *
 * @param {object}   node      - Nodo actual de la cadena.
 * @param {object}   [trigger] - { minLevel, item } de la evolución entrante.
 * @param {number}   depth     - Profundidad (0 = etapa inicial).
 * @returns {Array<object>} Etapas planas [{ id, name, sprite, trigger, minLevel }].
 */
function flattenEvolution(node, trigger, depth) {
  // Nodo actual como etapa.
  const id = extractIdFromUrl(node.species?.url || '');
  const current = {
    id,
    name: node.species?.name || null,
    sprite: id ? buildSpriteUrl(id) : null,
    spriteShiny: id ? buildShinySpriteUrl(id) : null,
    depth,
    // Datos del disparador de la evolución que LLEGÓ a esta etapa.
    trigger: trigger?.name || null,
    minLevel: trigger?.minLevel ?? null,
    item: trigger?.item || null,
  };

  const results = [current];

  // Cada hijo evoluciona DIRECTAMENTE desde esta etapa.
  const evolvesTo = Array.isArray(node.evolves_to) ? node.evolves_to : [];

  for (const child of evolvesTo) {
    const childTrigger = { name: null, minLevel: null, item: null };

    // La PokeAPI pone la información del gatillo en details[0] del hijo.
    const details = child.evolution_details?.[0] || {};
    if (details) {
      childTrigger.name = details.trigger?.name || null;   // level-up, trade, item...
      childTrigger.minLevel = details.min_level ?? null;   // Nivel mínimo (level-up).
      childTrigger.item = details.item?.name || null;      // Objeto usado (item).
    }

    // Concatenamos recursivamente la sub-cadena.
    results.push(...flattenEvolution(child, childTrigger, depth + 1));
  }

  return results;
}