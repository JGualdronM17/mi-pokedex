// ============================================================================
//  Componente: PokemonGrid
//  ---------------------------------------------------------------------------
//  Grid responsive (CSS Grid) que renderiza las tarjetas de Pokémon.
//  Encapsula los estados de CARGA (Loader), ERROR (ErrorMessage), VACÍO
//  (EmptyState) y DATOS (tarjetas). El padre solo le pasa el arreglo.
// ============================================================================

import PokemonCard from './PokemonCard.jsx';
import Loader from './Loader.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';

/**
 * Rejilla principal de resultados con sus cuatro estados posibles.
 *
 * @param {object}   props                   - Propiedades.
 * @param {object[]} props.pokemons          - Arreglo de Pokémon a pintar.
 * @param {boolean}  props.loading           - Si hay una carga en curso.
 * @param {string|null} props.error          - Mensaje de error (si existe).
 * @param {boolean}  props.shinyOn           - Toggle global shiny.
 * @param {Function} props.onRetry           - Reintento al fallar.
 * @param {Function} props.onOpen            - Abrir detalle de una tarjeta.
 * @param {Function} props.onToggleFavorite  - Alternar favorito.
 * @param {Function} props.isFavorite        - Predicado de favorito (id).
 * @param {string}   [props.emptyTitle]      - Título del estado vacío.
 * @param {string}   [props.emptyMessage]    - Mensaje del estado vacío.
 * @returns {JSX.Element} El grid completo.
 */
export default function PokemonGrid({
  pokemons,
  loading,
  error,
  shinyOn,
  onRetry,
  onOpen,
  onToggleFavorite,
  isFavorite,
  emptyTitle,
  emptyMessage,
}) {
  // ----- Estado 1: CARGANDO — nunca pantallas en blanco. -----
  if (loading) {
    return <Loader message="Cargando Pokémon…" size="l" />;
  }

  // ----- Estado 2: ERROR — mensaje claro + botón de reintento. -----
  if (error) {
    return <ErrorMessage message={error} onRetry={onRetry} />;
  }

  // ----- Estado 3: LISTA VACÍA — "sin resultados" claro. -----
  if (!pokemons || pokemons.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'Sin resultados'}
        message={emptyMessage || 'No hay Pokémon que coincidan con tu búsqueda.'}
      />
    );
  }

  // ----- Estado 4: DATOS — grid responsivo de tarjetas. -----
  // El catálogo (20) usa columnas fijas para que la última fila quede llena;
  // si el resultado no completa una fila recta, activamos auto-fit para que
  // las tarjetas de la última fila se estiren y no queden celdas vacías.
  const isSparse = pokemons.length % 4 !== 0;

  return (
    <div className={`pokemon-grid ${isSparse ? 'is-sparse' : ''}`}>
      {pokemons.map((pokemon) => (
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
  );
}