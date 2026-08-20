// ============================================================================
//  Componente: TypeBadge
//  ---------------------------------------------------------------------------
//  Insignia ("badge") de un tipo de Pokémon con su color oficial.
//  Pequeño, puro y reutilizable en tarjetas, detalle y comparador.
// ============================================================================

import { getTypeColor } from '../utils/typeColors.js';
import { capitalize } from '../utils/formatters.js';

/**
 * Insignia visual de un tipo.
 *
 * @param {object}  props        - Propiedades del componente.
 * @param {string} [props.type]  - Nombre del tipo ("fire", "water"...).
 * @returns {JSX.Element} Span estilizado con el color oficial del tipo.
 */
export default function TypeBadge({ type }) {
  // Color oficial del tipo (utilidad pura con fallback gris).
  const color = getTypeColor(type);

  return (
    <span
      className="type-badge"
      style={{
        backgroundColor: color.bg,
        color: color.text,
      }}
    >
      {capitalize(type)}
    </span>
  );
}