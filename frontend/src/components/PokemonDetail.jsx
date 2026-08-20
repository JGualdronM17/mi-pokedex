// ============================================================================
//  Componente: PokemonDetail
//  ---------------------------------------------------------------------------
//  Modal de detalle completo de un Pokémon (Nivel 1 + Niveles 2 y 3).
//  Carga su propia data vía useFetch (detalle + evoluciones) manteniéndose
//  autocontenido. Muestra: sprite (normal/shiny), ID, nombre, tipos, altura,
//  peso, stats con barras, habilidades, y su cadena evolutiva.
// ============================================================================

import { useEffect } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { pokeapi } from '../api/pokeapi.client.js';
import TypeBadge from './TypeBadge.jsx';
import EvolutionChain from './EvolutionChain.jsx';
import Loader from './Loader.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';
import { capitalize, formatHeight, formatId, formatStatLabel, formatWeight } from '../utils/formatters.js';

/**
 * Modal de detalle con datos autocargados.
 *
 * @param {object}   props                    - Propiedades.
 * @param {number|string} props.identifier    - ID o nombre del Pokémon a mostrar.
 * @param {boolean}  props.shinyOn            - Toggle global shiny.
 * @param {boolean}  props.isFavorite         - Si es favorito.
 * @param {Function} props.onToggleFavorite   - Alternar favorito.
 * @param {Function} props.onClose            - Cerrar el modal.
 * @param {Function} [props.onSelectEvolution]- Al elegir una etapa evolutiva.
 * @returns {JSX.Element|null} Modal o null si no hay identificador.
 */
export default function PokemonDetail({
  identifier,
  shinyOn,
  isFavorite,
  onToggleFavorite,
  onClose,
  onSelectEvolution,
}) {
  // Carga la ficha completa del Pokémon (usa el hook propio Nivel 3).
  const { data: detail, loading: loadingDetail, error: errorDetail, refetch: refetchDetail } =
    useFetch(
      () => (identifier ? pokeapi.detail(identifier) : null),
      [identifier],
      Boolean(identifier), // Solo se ejecuta si hay un Pokémon seleccionado.
    );

  // Carga la cadena evolutiva del mismo Pokémon en paralelo conceptual.
  const {
    data: evolutions,
    loading: loadingEvo,
    error: errorEvo,
    refetch: refetchEvo,
  } = useFetch(
    () => (identifier ? pokeapi.evolutions(identifier) : null),
    [identifier],
    Boolean(identifier),
  );

  // Bloquea el scroll del fondo SOLO mientras el modal esté abierto (UX móvil).
  useEffect(() => {
    // Si no hay Pokémon seleccionado, ni siquiera tocamos el scroll del body.
    if (!identifier) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      // Restauramos el valor original al cerrar el modal.
      document.body.style.overflow = previous;
    };
  }, [identifier]);

  // Sin Pokémon seleccionado no renderizamos nada.
  if (!identifier) return null;

  // Habilidades: solo las visibles (nunca exponemos ocultas por defecto).
  const visibleAbilities = detail?.abilities.filter((ability) => !ability.isHidden) || [];

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()} // Clic dentro NO cierra el modal.
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle de ${identifier}`}
      >
        {/* Botón de cierre siempre accesible (esquina superior derecha). */}
        <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar detalle">
          ✕
        </button>

        {/* Estado: carga del detalle. */}
        {loadingDetail && <Loader message="Cargando detalle…" size="l" />}

        {/* Estado: error de carga del detalle, con reintento. */}
        {errorDetail && <ErrorMessage message={`No se pudo cargar: ${errorDetail}`} onRetry={refetchDetail} />}

        {/* Estado: detalle cargado correctamente. */}
        {!loadingDetail && !errorDetail && detail && (
          <>
            {/* Encabezado: número, nombre y corazón de favorito. */}
            <header className="modal-header">
              <h2 className="modal-title">
                <span className="modal-id">{formatId(detail.id)}</span> {capitalize(detail.name)}
              </h2>
              <button
                type="button"
                className={`favorite-btn big ${isFavorite ? 'is-fav' : ''}`}
                onClick={() => onToggleFavorite(detail.id)}
                aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
              >
                {isFavorite ? '❤️' : '🤍'}
              </button>
            </header>

            {/* Sprite grande: normal o shiny según el toggle global. */}
            <div className="modal-sprite">
              <img
                src={shinyOn ? detail.sprites.frontShiny : detail.sprites.frontDefault}
                alt={`${capitalize(detail.name)} ${shinyOn ? 'shiny' : 'normal'}`}
                onError={(e) => {
                  // Si falta el sprite shiny de un raro Pokémon, degradamos al normal.
                  if (shinyOn && detail.sprites.frontDefault) {
                    e.currentTarget.src = detail.sprites.frontDefault;
                  } else {
                    e.currentTarget.style.visibility = 'hidden';
                  }
                }}
              />
              {/* Insignia indicadora del modo shiny activo. */}
              {shinyOn && <span className="shiny-badge">✨ Shiny</span>}
            </div>

            {/* Tipos del Pokémon (chips de color). */}
            <div className="modal-types">
              {detail.types.map((type) => (
                <TypeBadge key={String(type.slot)} type={type.name} />
              ))}
            </div>

            {/* Metadatos físicos formateados (m / kg). */}
            <div className="modal-meta">
              <div className="meta-item">
                <span className="meta-label">Altura</span>
                <span className="meta-value">{formatHeight(detail.height)}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Peso</span>
                <span className="meta-value">{formatWeight(detail.weight)}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Exp. base</span>
                <span className="meta-value">{detail.baseExperience ?? '—'}</span>
              </div>
            </div>

            {/* Stats con barras de progreso (base_stat / 255 = % completo). */}
            <section className="modal-section">
              <h3 className="modal-section-title">Estadísticas</h3>
              <div className="stats-list">
                {detail.stats.map((stat) => {
                  const percent = Math.min(100, Math.round(((stat.baseStat || 0) / 255) * 100));
                  return (
                    <div className="stat-row" key={stat.name}>
                      <span className="stat-name">{formatStatLabel(stat.name)}</span>
                      <div className="stat-track">
                        <div className="stat-fill" style={{ width: `${percent}%` }} />
                      </div>
                      <span className="stat-value">{stat.baseStat}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Habilidades visibles del Pokémon. */}
            {visibleAbilities.length > 0 && (
              <section className="modal-section">
                <h3 className="modal-section-title">Habilidades</h3>
                <ul className="abilities-list">
                  {visibleAbilities.map((ability) => (
                    <li key={ability.name} className="ability-item">
                      {capitalize(ability.name.replace(/-/g, ' '))}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Cadena evolutiva (Nivel 3) con su propio manejo de estados. */}
            <section className="modal-section">
              <h3 className="modal-section-title">Cadena evolutiva</h3>
              <EvolutionChain
                chain={evolutions}
                loading={loadingEvo}
                error={errorEvo}
                shinyOn={shinyOn}
                onSelect={onSelectEvolution}
              />
            </section>

            {/* Pie del modal: botón para reintentar solo la evolución si falló. */}
            {errorEvo && (
              <button type="button" className="btn btn-ghost" onClick={refetchEvo}>
                🔄 Reintentar evolución
              </button>
            )}
          </>
        )}

        {/* Estado absurdo: sin error pero sin datos (defensa extra). */}
        {!loadingDetail && !errorDetail && !detail && (
          <EmptyState title="Sin datos" message="No se pudo obtener este Pokémon." emoji="❓" />
        )}
      </div>
    </div>
  );
}