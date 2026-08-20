// ============================================================================
//  UTILIDAD - typeColors.js
//  ---------------------------------------------------------------------------
//  Mapa de colores de cada tipo de Pokémon para las insignias "badge" y los
//  fondos de las tarjetas. Copia de la paleta oficial, usada solo en UI.
// ============================================================================

/**
 * Colores por tipo (fondo claro + texto) para accesibilidad visual.
 * Si un tipo no está mapeado, usamos un gris neutro.
 */
const TYPE_COLORS = {
  normal: { bg: '#A8A77A', text: '#FFFFFF' },
  fire: { bg: '#EE8130', text: '#FFFFFF' },
  water: { bg: '#6390F0', text: '#FFFFFF' },
  electric: { bg: '#F7D02C', text: '#3b3b3b' },
  grass: { bg: '#7AC74C', text: '#FFFFFF' },
  ice: { bg: '#96D9D6', text: '#3b3b3b' },
  fighting: { bg: '#C22E28', text: '#FFFFFF' },
  poison: { bg: '#A33EA1', text: '#FFFFFF' },
  ground: { bg: '#E2BF65', text: '#3b3b3b' },
  flying: { bg: '#A98FF3', text: '#FFFFFF' },
  psychic: { bg: '#F95587', text: '#FFFFFF' },
  bug: { bg: '#A6B91A', text: '#FFFFFF' },
  rock: { bg: '#B6A136', text: '#FFFFFF' },
  ghost: { bg: '#735797', text: '#FFFFFF' },
  dragon: { bg: '#6F35FC', text: '#FFFFFF' },
  dark: { bg: '#705746', text: '#FFFFFF' },
  steel: { bg: '#B7B7CE', text: '#3b3b3b' },
  fairy: { bg: '#D685AD', text: '#FFFFFF' },
};

// Color por defecto para cualquier tipo desconocido.
const FALLBACK_COLOR = { bg: '#6b7280', text: '#FFFFFF' };

/**
 * Devuelve el color de UI de un tipo de Pokémon con fallback seguro.
 *
 * @param {string} typeName - Nombre en minúsculas del tipo.
 * @returns {{ bg: string, text: string }} Colores de fondo y texto.
 */
export function getTypeColor(typeName) {
  return TYPE_COLORS[typeName] || FALLBACK_COLOR;
}

export default getTypeColor;