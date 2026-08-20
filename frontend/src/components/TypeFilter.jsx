// ============================================================================
//  Componente: TypeFilter
//  ---------------------------------------------------------------------------
//  Selector de TIPO de Pokémon (Nivel 2: filtrar por fire/water/grass...).
//  Muestra todas las opciones cargadas desde el backend y una opción "Todos".
// ============================================================================

/**
 * Select desplegable de tipos + botón para quitar el filtro activo.
 *
 * @param {object}  props            - Propiedades.
 * @param {string[]} props.types     - Lista de tipos disponibles.
 * @param {string|null} props.value  - Tipo seleccionado (null = todos).
 * @param {Function} props.onChange  - Callback con el nuevo tipo ('' = todos).
 * @returns {JSX.Element} Controles del filtro por tipo.
 */
export default function TypeFilter({ types, value, onChange }) {
  /**
   * Marca si existe un filtro activo para mostrar el botón de limpiar.
   */
  const isFiltering = Boolean(value);

  return (
    <div className="type-filter">
      <label htmlFor="type-select" className="type-filter-label">
        Filtrar por tipo
      </label>

      <div className="type-filter-controls">
        {/* Select nativo (accesible y responsivo) con las opciones de tipos. */}
        <select
          id="type-select"
          className="type-select"
          value={value || ''}
          onChange={(e) => onChange(e.target.value || null)}
        >
          {/* Opción por defecto: muestra TODO el catálogo. */}
          <option value="">Todos los tipos</option>
          {/* Carga perezosa: los tipos llegan del backend ya ordenados. */}
          {types.map((type) => (
            <option key={type} value={type}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>

        {/* Botón "quitar filtro": aparece solo si hay uno activo. */}
        {isFiltering && (
          <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange(null)}>
            ✕ Quitar filtro
          </button>
        )}
      </div>
    </div>
  );
}