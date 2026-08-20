// ============================================================================
//  UTILIDAD - formatters.js
//  ---------------------------------------------------------------------------
//  Funciones puras de formateo para presentar los datos crudos de la PokeAPI
//  (vía backend) de forma legible: #24, 0.4 m, 6.0 kg, nombre capitalizado.
// ============================================================================

/**
 * Convierte un nombre en minúsculas ("pikachu") a nombre propio ("Pikachu").
 *
 * @param {string} name - Nombre crudo del Pokémon.
 * @returns {string} Nombre con la primera letra en mayúscula.
 */
export function capitalize(name) {
  if (!name) return '—';
  return String(name).charAt(0).toUpperCase() + String(name).slice(1);
}

/**
 * Formatea el ID con padding a 3 dígitos al estilo Pokédex: 25 -> "#025".
 *
 * @param {number} id - ID nacional.
 * @returns {string} "#025" (4+ dígitos sin cortar).
 */
export function formatId(id) {
  if (id === null || id === undefined) return '#???';
  return `#${String(id).padStart(3, '0')}`;
}

/**
 * Convierte la altura de la PokeAPI (decímetros) a metros con 1 decimal.
 *
 * @param {number} decimeters - Altura cruda en decímetros.
 * @returns {string} "0.4 m"
 */
export function formatHeight(decimeters) {
  if (decimeters === null || decimeters === undefined) return '—';
  return `${(decimeters / 10).toFixed(1)} m`;
}

/**
 * Convierte el peso de la PokeAPI (hectogramos) a kilogramos con 1 decimal.
 *
 * @param {number} hectograms - Peso crudo en hectogramos.
 * @returns {string} "6.0 kg"
 */
export function formatWeight(hectograms) {
  if (hectograms === null || hectograms === undefined) return '—';
  return `${(hectograms / 10).toFixed(1)} kg`;
}

/**
 * Nombres de stats legibles en español para la UI.
 * La PokeAPI los entrega en inglés crudo (hp, attack, defense...).
 *
 * @type {Record<string, string>}
 */
export const STAT_LABELS = {
  hp: 'PS',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'Ataque Especial',
  'special-defense': 'Defensa Especial',
  speed: 'Velocidad',
};

/**
 * Traduce el nombre de una stat a su etiqueta o la capitaliza si es nueva.
 *
 * @param {string} statName - Nombre crudo ("speed").
 * @returns {string} Etiqueta presentable.
 */
export function formatStatLabel(statName) {
  return STAT_LABELS[statName] || capitalize(statName);
}

/**
 * Traduce el disparador de una evolución a una descripción breve.
 *
 * @param {string|null} trigger - "level-up", "use-item", "trade", etc.
 * @returns {string} Descripción legible.
 */
export function formatTrigger(trigger, minLevel, item) {
  switch (trigger) {
    case 'level-up':
      return minLevel ? `Nivel ${minLevel}` : 'Sube de nivel';
    case 'use-item':
      return item ? `Usar ${item.replace(/-/g, ' ')}` : 'Usando objeto';
    case 'trade':
      return 'Intercambio';
    case 'use-item-block':
      return item ? `Este bloquea con ${item}` : 'Objeto bloqueante';
    default:
      return trigger ? capitalize(trigger.replace(/-/g, ' ')) : 'Evolución';
  }
}