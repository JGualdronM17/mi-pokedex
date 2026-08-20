// ============================================================================
//  Componente: EmptyState
//  ---------------------------------------------------------------------------
//  Mensaje claro cuando no hay resultados (búsqueda sin coincidencias).
//  Requisito clase 6: "mensajes claros si no se encuentra ningún Pokémon".
// ============================================================================

/**
 * Estado de lista vacía.
 *
 * @param {object}  props           - Propiedades.
 * @param {string} [props.title]    - Título corto del mensaje.
 * @param {string} [props.message]  - Detalle que guía al usuario.
 * @param {string} [props.emoji]    - Emoji decorativo.
 * @returns {JSX.Element} Bloque centrado de "sin resultados".
 */
export default function EmptyState({
  title = 'Sin resultados',
  message = 'Prueba con otro término de búsqueda.',
  emoji = '🔍',
}) {
  return (
    <div className="state-box state-empty" role="status">
      <span className="state-emoji" aria-hidden="true">
        {emoji}
      </span>
      <strong className="state-title">{title}</strong>
      <p className="state-text">{message}</p>
    </div>
  );
}