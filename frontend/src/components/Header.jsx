// ============================================================================
//  Componente: Header
//  ---------------------------------------------------------------------------
//  Cabecera de marca de la "Pokedex JG" con el rediseño "Edición Obsidiana":
//    - Sello-medallón: círculo dorado con pokebola de línea (estática).
//    - Título serif "Pokedex JG" (JG en oro cursiva), sin degradados neón.
//    - Línea de registro estilo archivo con el autor.
//    - Toggle de sprites SHINY (Nivel 2) y acceso a FAVORITOS (Nivel 3).
// ============================================================================

/**
 * Cabecera principal de la aplicación.
 *
 * @param {object}  props                    - Propiedades.
 * @param {boolean} props.shinyOn            - Si muestra paletas shiny.
 * @param {Function} props.onToggleShiny     - Callback del switch.
 * @param {number}  props.favoritesCount     - Nº de favoritos guardados.
 * @param {boolean} props.favoritesOpen      - Si el panel de favoritos está abierto.
 * @param {Function} props.onToggleFavorites - Callback del panel.
 * @returns {JSX.Element} Cabecera con marca y controles globales.
 */
export default function Header({
  shinyOn,
  onToggleShiny,
  favoritesCount,
  favoritesOpen,
  onToggleFavorites,
}) {
  return (
    <header className="app-header">
      {/* Bloque izquierdo: medallón + marca "Pokedex JG". */}
      <div className="header-brand">
        {/* Sello-medallón de la colección (CSS puro, estático). */}
        <div className="seal" aria-hidden="true">
          <span className="seal-ball" />
        </div>

        <div className="header-titles">
          {/* Nombre EXIGIDO del proyecto; JG destaca en oro cursiva. */}
          <h1 className="header-title">
            Pokedex <span className="header-jg">JG</span>
          </h1>
          {/* Línea de registro: autor + materia. */}
          <p className="header-subtitle">
            colección de <strong>Juan Gualdrón</strong> · LPR07304 · clase 06
          </p>
        </div>
      </div>

      {/* Bloque derecho: controles globales (shiny + favoritos). */}
      <div className="header-controls">
        {/* Toggle SHINY (accesible via label). */}
        <label className="shiny-toggle" title="Activar/desactivar sprites shiny">
          <span className="shiny-label">✨ Shiny</span>
          <input
            type="checkbox"
            checked={shinyOn}
            onChange={onToggleShiny}
            aria-label="Activar o desactivar sprites shiny"
          />
          <span className="shiny-switch" aria-hidden="true" />
        </label>

        {/* Botón de favoritos con contador (Nivel 3 - localStorage). */}
        <button
          type="button"
          className={`btn btn-favorites ${favoritesOpen ? 'is-active' : ''}`}
          onClick={onToggleFavorites}
        >
          <span className="heart-icon" aria-hidden="true">
            {favoritesCount > 0 ? '❤️' : '🤍'}
          </span>
          Favoritos
          {/* Badge con la cantidad actual de favoritos (0 oculta ruido). */}
          {favoritesCount > 0 && <span className="favorites-count">{favoritesCount}</span>}
        </button>
      </div>
    </header>
  );
}