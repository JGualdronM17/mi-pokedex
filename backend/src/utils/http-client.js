// ============================================================================
//  CAPA DE UTILIDADES HTTP - http-client.js
//  ---------------------------------------------------------------------------
//  Cliente HTTP reutilizable que encapsula `fetch` con:
//    - Timeout por request (AbortController).
//    - Reintentos automáticos ante fallos transitorios (red / 5xx).
//    - Validación de `response.ok` (404, 500 nunca son "éxito").
//    - Parseo seguro de JSON.
//
//  Esta es la ÚNICA capa que sabe que existe una red. Los servicios y
//  controladores dependen únicamente de esta abstracción.
// ============================================================================

import config from '../config/env.js';

// Nombres de tipos de error internos, para distinguir causas en el controller.
export const HTTP_ERROR_TYPES = Object.freeze({
  NOT_FOUND: 'NOT_FOUND',        // El recurso no existe en el proveedor (404).
  TIMEOUT: 'TIMEOUT',            // El proveedor no respondió a tiempo.
  SERVER_ERROR: 'SERVER_ERROR',  // El proveedor respondió 5xx.
  CLIENT_ERROR: 'CLIENT_ERROR',  // El proveedor respondió 4xx (no 404).
  NETWORK: 'NETWORK',            // Falla de red / DNS / conexión rechazada.
  PARSE: 'PARSE',                // La respuesta no era JSON válido.
});

/**
 * Error tipado de la capa HTTP. Permite que el controlador traduzca
 * directamente este error a un código de estado HTTP correcto.
 *
 * @typedef {Object} HttpClientError
 * @property {string} type    - Uno de los valores de HTTP_ERROR_TYPES.
 * @property {string} message - Mensaje legible para el usuario final.
 * @property {number} [status]- Estado HTTP original del proveedor (si aplica).
 */
export class HttpClientError extends Error {
  constructor(type, message, status) {
    // `Error.name` es la clase; pasamos el nombre del tipo por claridad.
    super(message);
    this.name = 'HttpClientError';
    this.type = type;
    this.status = status ?? null;
  }
}

/**
 * Intenta parsear el cuerpo de una respuesta como JSON.
 * Si el cuerpo está vacío o no es JSON, devuelve `null` en lugar de lanzar.
 *
 * @param {Response} response - Objeto Response del fetch.
 * @returns {Promise<object|null>} Datos parseados o null.
 */
async function parseJsonSafe(response) {
  const text = await response.text(); // Lee el cuerpo crudo una sola vez.
  if (!text) return null;             // Respuesta sin cuerpo (ej. 204).
  try {
    return JSON.parse(text);          // JSON estricto (no eval, seguro).
  } catch {
    // Respuesta no-json: no es lo esperado, pero no rompemos el hilo del
    // HTTP; devolvemos null y el error real es EXTERNO a este paso.
    return null;
  }
}

/**
 * Ejecuta `fetch` contra la PokeAPI con configuración segura.
 *
 * @param {string}   path               - Ruta relativa a la base (ej. "/pokemon/25").
 * @param {object}   [extraOptions]     - Opciones extra de fetch (method, body...).
 * @param {object}   [timeoutMs]        - Timeout personalizado (ms).
 * @returns {Promise<object|null>} Cuerpo JSON de la respuesta (o null).
 * @throws {HttpClientError} En cualquiera de los casos de error documentados.
 */
export async function httpGet(path, extraOptions = {}, timeoutMs = config.requestTimeoutMs) {
  // Construcción de la URL absoluta: base oficial + ruta solicitada.
  const url = `${config.pokeApiBaseUrl}${path}`;

  // Número de intentos = 1 ejecución inicial + reintentos.
  const attempts = 1 + config.maxRetries;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    // AbortController permite cancelar el fetch si se agota el timeout.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        // Cabeceras estándar para consumir una API REST JSON.
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        // Señal que dispara el abort al cumplirse el timeout.
        signal: controller.signal,
        ...extraOptions, // Permite sobrescribir en casos específicos.
      });

      const body = await parseJsonSafe(response);

      // 404 del proveedor = recurso no existente.
      if (response.status === 404) {
        throw new HttpClientError(
          HTTP_ERROR_TYPES.NOT_FOUND,
          `El recurso solicitado no existe en la PokeAPI.`,
          response.status,
        );
      }

      // Éxito (2xx): devolvemos los datos.
      if (response.ok) {
        return body;
      }

      // 5xx en el proveedor: reintentar (error transitorio típico).
      if (response.status >= 500) {
        throw new HttpClientError(
          HTTP_ERROR_TYPES.SERVER_ERROR,
          `El proveedor responde con un error interno (${response.status}).`,
          response.status,
        );
      }

      // Cualquier otro 4xx (400, 401, 403, 429...): sin reintento.
      throw new HttpClientError(
        HTTP_ERROR_TYPES.CLIENT_ERROR,
        `Error del cliente al consultar el proveedor (${response.status}).`,
        response.status,
      );
    } catch (error) {
      // Si la causa fue el abort del timeout:
      if (error.name === 'AbortError') {
        throw new HttpClientError(
          HTTP_ERROR_TYPES.TIMEOUT,
          `El proveedor tardó demasiado en responder.`,
        );
      }

      // Si ya es un error tipado de esta capa, lo propagamos tal cual
      // (los 404, por ejemplo, jamás se reintentan).
      if (error instanceof HttpClientError) {
        // Excepción: los 5xx SÍ se reintentan las veces configuradas.
        if (error.type !== HTTP_ERROR_TYPES.SERVER_ERROR || attempt === attempts) {
          throw error;
        }
      } else {
        // Error de red puro (fetch lanzó TypeError): reintentable.
        if (attempt === attempts) {
          throw new HttpClientError(
            HTTP_ERROR_TYPES.NETWORK,
            `No se pudo conectar con el proveedor: ${error.message}`,
          );
        }
      }
    } finally {
      // Cierra el timer SIEMPRE, evita fugas de memoria por listeners.
      clearTimeout(timer);
    }
  }

  // Ramita teórica: si el bucle termina sin return ni throw, lanzamos genérico.
  throw new HttpClientError(
    HTTP_ERROR_TYPES.NETWORK,
    'No se pudo completar la solicitud al proveedor.',
  );
}