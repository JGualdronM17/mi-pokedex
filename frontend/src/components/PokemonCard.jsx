// ============================================================================
//  Componente: PokemonCard
//  ---------------------------------------------------------------------------
//  Tarjeta "ficha de archivo" del rediseño Edición Obsidiana. Plana, sin
//  levitación, sin neón: Nº de registro (mono), placa de especie, sprite
//  ESTÁTICO con sombra de apoyo, nombre serif, tipos en sello y corazón
//  de favoritos.
// ============================================================================

import TypeBadge from './TypeBadge.jsx';
import { formatId, capitalize } from '../utils/formatters.js';

/**
 * Tarjeta interactiva de un Pokémon.
 *
 * @param {object}   props                   - Propiedades.
 * @param {object}   props.pokemon           - { id, name, sprite, spriteShiny, types? }.
 * @param {boolean}  props.shinyOn           - Si se muestran los sprites shiny.
 * @param {boolean}  props.isFavorite        - Si el Pokémon está en favoritos.
 * @param {Function} props.onToggleFavorite  - Callback de favorito (recibe id).
 * @param {Function} props.onOpen            - Callback para abrir el detalle.
 * @returns {JSX.Element} Ficha de archivo del grid.
 */
export default function PokemonCard({ pokemon, shinyOn, isFavorite, onToggleFavorite, onOpen }) {
  // Elegimos el sprite según el toggle global de shiny.
  const sprite = shinyOn && pokemon.spriteShiny ? pokemon.spriteShiny : pokemon.sprite;

  // Los tipos llegan solo en detalle/búsqueda; la tarjeta los pinta si existen.
  const types = Array.isArray(pokemon.types) ? pokemon.types : [];

  /**
   * Detiene la propagación del clic del corazón para no abrir el detalle.
   *
   * @param {MouseEvent} event - Evento de clic del navegador.
   */
  const handleFavoriteClick = (event) => {
    event.stopPropagation();
    onToggleFavorite(pokemon.id);
  };

  return (
    <article
      className={`pokemon-card ${isFavorite ? 'is-favorite' : ''}`}
      onClick={() => onOpen(pokemon)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        // Accesibilidad: Enter o Espacio abren el detalle igual que el clic.
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(pokemon);
        }
      }}
    >
      {/* Cabecera de ficha: Nº de registro (izq) + placa de especie (der). */}
      <div className="card-registry">
        <span className="card-id">{formatId(pokemon.id)}</span>
        <span className="card-chip--level">#{String(pokemon.id).padStart(4, '0')}</span>
      </div>

      {/* Zona del sprite: ESTÁTICA con sombra de apoyo en el suelo. */}
      <div className="card-sprite">
        <img
          src={sprite}
          alt={`${capitalize(pokemon.name)}`}
          loading="lazy"
          onError={(e) => {
            // Si un sprite fallara, no rompemos el grid: degradamos visualmente.
            e.currentTarget.style.visibility = 'hidden';
          }}
        />
      </div>

      {/* Datos principales de la ficha. */}
      <div className="card-info">
        <h3 className="card-name">{capitalize(pokemon.name)}</h3>
        {types.length > 0 && (
          <div className="card-types">
            {types.map((type) => (
              <TypeBadge key={`${pokemon.id}-${type}`} type={type} />
            ))}
          </div>
        )}
      </div>

      {/* Botón flotante de favoritos (corazón). */}
      <button
        type="button"
        className={`favorite-btn ${isFavorite ? 'is-fav' : ''}`}
        onClick={handleFavoriteClick}
        aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        title={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
      >
        {isFavorite ? '❤️' : '🤍'}
      </button>
    </article>
  );
}