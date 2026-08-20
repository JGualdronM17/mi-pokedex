// ============================================================================
//  Componente: ComparePanel
//  ---------------------------------------------------------------------------
//  Nivel 2 - "Comparar 2 Pokémon lado a lado". Panel con dos ranuras;
//  cada una tiene su buscador, carga su detalle de forma independiente y
//  muestra sprite, tipos y stats en barras paralelas para comparar.
// ============================================================================

import { useState } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { pokeapi } from '../api/pokeapi.client.js';
import TypeBadge from './TypeBadge.jsx';
import Loader from './Loader.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import { capitalize, formatId, formatStatLabel } from '../utils/formatters.js';

// Sugerencias rápidas para facilitar la demo del comparador.
const QUICK_PICKS = [
  { id: 25, name: 'pikachu' },
  { id: 6, name: 'charizard' },
  { id: 150, name: 'mewtwo' },
  { id: 130, name: 'gyarados' },
];

/**
 * Ranura individual de comparación (autocontenida).
 *
 * @param {object}  props                - Propiedades.
 * @param {string}  props.label          - Etiqueta de la ranura ("1" / "2").
 * @param {boolean} props.shinyOn        - Toggle global shiny.
 * @returns {JSX.Element} Columna comparativa.
 */
function CompareSlot({ label, shinyOn }) {
  // Texto del input y el identificador "confirmado" (en el que se hace fetch).
  const [query, setQuery] = useState('');
  const [identifier, setIdentifier] = useState('');

  // Detalle del Pokémon confirmado (ignora el tecleo hasta Enter/botón).
  const { data: detail, loading, error, refetch } = useFetch(
    () => (identifier ? pokeapi.detail(identifier) : null),
    [identifier],
    Boolean(identifier),
  );

  /**
   * Confirma la búsqueda (minúsculas + formato seguro) y dispara el fetch.
   */
  const confirm = () => {
    const clean = query.trim().toLowerCase();
    if (clean) {
      setIdentifier(clean);
    }
  };

  return (
    <div className="compare-slot">
      <h3 className="compare-slot-title">Pokémon {label}</h3>

      {/* Buscador de la ranura + botón confirmar. */}
      <div className="compare-search">
        <input
          type="text"
          value={query}
          placeholder="Nombre o ID…"
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && confirm()}
          aria-label={`Buscar Pokémon ${label}`}
        />
        <button type="button" className="btn btn-primary" onClick={confirm}>
          OK
        </button>
      </div>

      {/* Atajos rápidos para probar la demo sin escribir. */}
      <div className="quick-picks">
        {QUICK_PICKS.map((pick) => (
          <button
            key={pick.id}
            type="button"
            className="chip"
            onClick={() => {
              setQuery(pick.name);
              setIdentifier(pick.name);
            }}
          >
            {capitalize(pick.name)}
          </button>
        ))}
      </div>

      {/* Cargando / Error / Detalle según el estado. */}
      {loading && <Loader message="Comparando…" size="m" />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}

      {!loading && !error && detail && (
        <div className="compare-detail">
          {/* Encabezado: sprite + id + nombre. */}
          <div className="compare-head">
            <img
              src={shinyOn ? detail.sprites.frontShiny : detail.sprites.frontDefault}
              alt={capitalize(detail.name)}
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden';
              }}
            />
            <div>
              <span className="card-id">{formatId(detail.id)}</span>
              <h4 className="compare-name">{capitalize(detail.name)}</h4>
            </div>
          </div>

          {/* Tipos del Pokémon comparado. */}
          <div className="compare-types">
            {detail.types.map((type) => (
              <TypeBadge key={String(type.slot)} type={type.name} />
            ))}
          </div>

          {/* Stats en barras (misma escala que el detalle: /255). */}
          <div className="compare-stats">
            {detail.stats.map((stat) => {
              const percent = Math.min(100, Math.round(((stat.baseStat || 0) / 255) * 100));
              return (
                <div className="compare-stat" key={stat.name}>
                  <span className="stat-name">{formatStatLabel(stat.name)}</span>
                  <div className="stat-track">
                    <div className="stat-fill" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="stat-value">{stat.baseStat}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Panel completo del comparador lado a lado.
 *
 * @param {object}  props              - Propiedades.
 * @param {boolean} props.shinyOn      - Toggle global shiny.
 * @param {Function} props.onClose     - Cerrar panel.
 * @returns {JSX.Element} Dos columnas comparativas + cierre.
 */
export default function ComparePanel({ shinyOn, onClose }) {
  return (
    <section className="compare-panel" aria-label="Comparador de Pokémon">
      {/* Cabecera del panel. */}
      <header className="compare-header">
        <h2 className="compare-title">⚔️ Comparar Pokémon</h2>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar comparador">
          ✕
        </button>
      </header>

      {/* Las dos ranuras (lado a lado en escritorio, apiladas en móvil). */}
      <div className="compare-slots">
        <CompareSlot label="1" shinyOn={shinyOn} />
        <CompareSlot label="2" shinyOn={shinyOn} />
      </div>
    </section>
  );
}