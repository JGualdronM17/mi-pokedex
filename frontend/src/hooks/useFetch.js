// ============================================================================
//  HOOK useFetch - Nivel 3 (hook propio y reutilizable)
//  ---------------------------------------------------------------------------
//  Encapsula el ciclo de vida de una petición asíncrona a nuestro backend:
//    { data, loading, error, refetch }
//  Evita repetir useState/useEffect en cada componente y centraliza los
//  estados de carga y error que exige el documento (sin pantallas en blanco).
//
//  Detalle de robustez: la función `fetcher` se guarda en una ref, de modo
//  que el hook siempre invoca la versión MÁS RECIENTE aunque cambie entre
//  renders, sin sufrir closures obsoletas ni bucles infinitos de efecto.
// ============================================================================

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Devuelve un estado tipado para cualquier GET del backend.
 *
 * @param {Function} fetcher   - Función que devuelve una Promise
 *                               (ej. () => pokeapi.detail('pikachu')).
 * @param {Array}    deps      - Dependencias: cambia cualquiera -> re-fetch.
 * @param {boolean}  [enabled] - Si false no ejecuta (p.ej. búsqueda vacía).
 * @returns {{ data: unknown, loading: boolean, error: string|null, refetch: Function }}
 */
export function useFetch(fetcher, deps = [], enabled = true) {
  // Estado principal: los datos ya resueltos por el backend.
  const [data, setData] = useState(null);
  // Indicador de petición en curso (para los spinners).
  const [loading, setLoading] = useState(false);
  // Mensaje de error legible si algo falla (red, backend, proveedor).
  const [error, setError] = useState(null);

  // Ref con la ÚLTIMA versión de fetcher y enabled (evita closures viejas).
  const latestRef = useRef({ fetcher, enabled });

  // Se actualiza en cada render ANTES de cualquier efecto.
  latestRef.current = { fetcher, enabled };

  // Ref para no actualizar estado si el componente ya se desmontó.
  const mountedRef = useRef(true);

  // Al desmontar marcamos el flag; los setState posteriores se ignoran.
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /**
   * Ejecuta la petición con su ciclo: loading -> data | error.
   * La referencia es estable (useCallback sin deps) para no re-triggerear.
   */
  const run = useCallback(async () => {
    const { fetcher: currentFetcher, enabled: currentEnabled } = latestRef.current;

    // Sin "arma" no hay petición (casos de búsqueda vacía, modales cerrados).
    if (!currentEnabled || typeof currentFetcher !== 'function') {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await currentFetcher();
      if (mountedRef.current) {
        setData(result);
      }
    } catch (err) {
      // Mensaje amigable para el usuario; nunca el stack interno.
      if (mountedRef.current) {
        setError(err?.message || 'Ocurrió un error inesperado.');
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Dispara la petición inicialmente y cuando cambien las dependencias.
  // Incluimos `enabled` en la clave: si el llamador lo alterna (true<->false)
  // SIN variar las deps, el efecto también re-ejecuta (p.ej. al limpiar la
  // búsqueda el catálogo debe recargarse aunque `page` siga siendo 0).
  const updatesKey = JSON.stringify([...deps, enabled]);
  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatesKey]);

  // Regresamos el estado y un `refetch` manual para reintentos de usuario.
  return { data, loading, error, refetch: run };
}