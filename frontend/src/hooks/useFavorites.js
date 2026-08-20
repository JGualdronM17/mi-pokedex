// ============================================================================
//  HOOK useFavorites - Nivel 3 (favoritos con localStorage)
//  ---------------------------------------------------------------------------
//  Gestión de la lista de Pokémon favoritos del usuario, persistida en
//  localStorage del navegador (sobrevive recargas y cierres de pestaña).
//  Expone: { favorites, isFavorite, toggleFavorite, clearFavorites }
// ============================================================================

import { useCallback, useEffect, useState } from 'react';

// Clave de almacenamiento. Namespaced "pokedex-jg" para no chocar con otras apps.
const STORAGE_KEY = 'pokedex_jg_favorites_v1';

/**
 * Lee los favoritos almacenados de forma segura (JSON corrupto -> lista vacía).
 *
 * @returns {number[]} Array de IDs de Pokémon favoritos.
 */
function readStoredFavorites() {
  try {
    // En entornos SSR/testing podríamos no tener window.
    if (typeof window === 'undefined') return [];
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    // Validación: garantizamos que siempre sea un arreglo de números.
    return Array.isArray(parsed) ? parsed.filter((n) => Number.isInteger(n)) : [];
  } catch {
    // localStorage bloqueado o JSON corrupto: fallamos silenciosamente.
    return [];
  }
}

/**
 * Hook principal de favoritos.
 *
 * @returns {{
 *   favorites: number[],
 *   isFavorite: (id:number)=>boolean,
 *   toggleFavorite: (id:number)=>void,
 *   clearFavorites: ()=>void
 * }}
 */
export function useFavorites() {
  // Estado inicial: lo que haya guardado en localStorage.
  const [favorites, setFavorites] = useState(readStoredFavorites);

  // Efecto de persistencia: cada cambio en la lista se escribe al storage.
  // localStorage es síncrono; la escritura es ligera para decenas de IDs.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Si el storage está lleno/bloqueado ignoramos (no rompemos la app).
    }
  }, [favorites]);

  /**
   * Verifica si un ID ya es favorito.
   *
   * @param {number} id - ID nacional del Pokémon.
   * @returns {boolean} true si está en favoritos.
   */
  const isFavorite = useCallback(
    (id) => favorites.includes(id),
    [favorites],
  );

  /**
   * Añade o elimina un Pokémon de favoritos (toggle in-place, sin duplicados).
   *
   * @param {number} id - ID nacional del Pokémon a alternar.
   */
  const toggleFavorite = useCallback((id) => {
    setFavorites((prev) =>
      // Si está, se quita; si no, se añade (síncrono con el nuevo estado).
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id],
    );
  }, []);

  /**
   * Vacía la lista de favoritos por completo.
   */
  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return { favorites, isFavorite, toggleFavorite, clearFavorites };
}