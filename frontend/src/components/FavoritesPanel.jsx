// ============================================================================
//  Componente: FavoritesPanel
//  ---------------------------------------------------------------------------
//  Nivel 3 - "Favoritos con localStorage". Muestra los Pokémon favoritos del
//  usuario (ids persistidos) resolviendo sus fichas resumidas contra el
//  backend (endpoint /favorites). Permite quitarlos y vaciar la lista.
// ============================================================================

import { useMemo } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { pokeapi } from '../api/pokeapi.client.js';
import PokemonCard from './PokemonCard.jsx';
import Loader from './Loader.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';

/**
 * Panel lateral de favoritos.
 *
 * @param {object}   props                    - Propiedades.
 * @param {number[]} props.favorites          - IDs de Pokémon favoritos.
 * @param {boolean}  props.shinyOn            - Toggle global shiny.
 * @param {boolean}  props.isOpen             - Si el panel está abierto.
 * @param {Function} props.onClose            - Cerrar panel.
 * @param {Function} props.onToggleFavorite   - Quitar un favorito (id).
 * @param {Function} props.onClearFavorites   - Vaciar todos.
 * @param {Function} props.onOpen             - Abrir detalle desde el panel.
 * @param {Function} props.isFavorite         - Predicado de favorito.
 * @returns {JSX.Element|null} Panel o null si está cerrado.
 */
export default function FavoritesPanel({
  favorites,
  shinyOn,
  isOpen,
  onClose,
  onToggleFavorite,
  onClearFavorites,
  onOpen,
  isFavorite,
}) {
  /**
   * Clave estable para el fetch: los ids ordenados como CSV.
   * El hook re-fetch automáticamente cuando cambian los favoritos.
   */
  const idsKey = useMemo(() => [...favorites].sort((a, b) => a - b).join(','), [favorites]);

  // Resolución de las fichas resumidas desde el backend (sin tocar PokeAPI).
  const { data: items, loading, error, refetch } = useFetch(
    () => (idsKey ? pokeapi.favorites(idsKey) : null),
    [idsKey],
    isOpen && idsKey.length > 0,
  );

  // Panel cerrado -> nada que renderizar.
  if (!isOpen) return null;

  return (
    <aside className="favorites-panel" aria-label="Panel de favoritos">
      {/* Cabecera del panel. */}
      <header className="favorites-header">
        <h2 className="favorites-title">❤️ Favoritos</h2>
        <div className="favorites-actions">
          {/* Vaciar favoritos, visible solo si hay alguno. */}
          {favorites.length > 0 && (
            <button type="button" className="btn btn-danger btn-small" onClick={onClearFavorites}>
              Vaciar
            </button>
          )}
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar favoritos">
            ✕
          </button>
        </div>
      </header>

      {/* Texto que explica la persistencia (localStorage, Nivel 3). */}
      <p className="favorites-hint">Tus favoritos se guardan en este navegador (localStorage).</p>

      {/* Estados: carga / error / vacío / contenido. */}
      {loading && <Loader message="Cargando favoritos…" size="m" />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}
      {!loading && !error && favorites.length === 0 && (
        <EmptyState
          title="Sin favoritos aún"
          message="Toca el corazón de cualquier Pokémon para guardarlo aquí."
          emoji="❤️"
        />
      )}

      {!loading && !error && items && items.length > 0 && (
        <div className="favorites-list">
          {items.map((pokemon) => (
            <PokemonCard
              key={pokemon.id}
              pokemon={pokemon}
              shinyOn={shinyOn}
              isFavorite={isFavorite(pokemon.id)}
              onToggleFavorite={onToggleFavorite}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}
    </aside>
  );
}