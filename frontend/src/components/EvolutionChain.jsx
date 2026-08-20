// ============================================================================
//  Componente: EvolutionChain
//  ---------------------------------------------------------------------------
//  Muestra la cadena evolutiva de un Pokémon (Nivel 3) de forma horizontal:
//  sprite -> sprite -> sprite, con la condición de cada salto (nivel/objeto).
// ============================================================================

import Loader from './Loader.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';
import { capitalize, formatTrigger } from '../utils/formatters.js';

/**
 * Cadena evolutiva completa.
 *
 * @param {object}  props                - Propiedades.
 * @param {object[]} props.chain         - Etapas [{id, name, sprite, trigger, minLevel}].
 * @param {boolean}  props.loading       - Carga en curso.
 * @param {string}   props.error         - Error (si existe).
 * @param {boolean}  props.shinyOn       - Toggle shiny global.
 * @param {Function} [props.onSelect]    - Al hacer clic en una etapa (re-detail).
 * @returns {JSX.Element} Sección de evolución.
 */
export default function EvolutionChain({ chain, loading, error, shinyOn, onSelect }) {
  // Estados de la sub-sección: spinnee o error o vacío o contenido.
  if (loading) {
    return <Loader message="Cargando evolución…" size="s" variant="inline" />;
  }

  if (error) {
    return <ErrorMessage message={`Evolución: ${error}`} />;
  }

  // Pokémon sin evolución (p.ej. Ditto) → mensaje amable, no celda vacía.
  if (!chain || chain.length < 2) {
    return <EmptyState title="Sin evolución" message="Este Pokémon no evoluciona." emoji="🌀" />;
  }

  return (
    <div className="evo-chain">
      {chain.map((stage, index) => {
        // Etapas en pasos intermedios muestran cómo se llegó a la siguiente.
        const isLast = index === chain.length - 1;
        // Sprite según toggle global shiny.
        const sprite = shinyOn && stage.spriteShiny ? stage.spriteShiny : stage.sprite;

        return (
          <div className="evo-step" key={`${stage.id}-${index}`}>
            {/* Etapa: sprite clicable (reabre detalle de esa etapa). */}
            <button
              type="button"
              className="evo-stage"
              onClick={() => onSelect?.(stage)}
              title={`Ver detalle de ${capitalize(stage.name)}`}
            >
              <img
                src={sprite}
                alt={capitalize(stage.name)}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.visibility = 'hidden';
                }}
              />
              <span className="evo-name">{capitalize(stage.name)}</span>
            </button>

            {/* Flecha entre etapas + condición del salto (Nivel, objeto…). */}
            {!isLast && (
              <div className="evo-arrow" aria-hidden="true">
                <span className="evo-arrow-line">→</span>
                {/* Condición legible para el usuario: "Nivel 16", "Usar piedra…" */}
                <span className="evo-trigger">
                  {formatTrigger(chain[index + 1]?.trigger, chain[index + 1]?.minLevel, chain[index + 1]?.item)}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}