// ============================================================================
//  Componente: ErrorMessage
//  ---------------------------------------------------------------------------
//  Estado de error amigable con opción de "Reintentar".
//  Nunca se muestra un error técnico crudo; siempre un mensaje claro con
//  una salida de acción para el usuario.
// ============================================================================

/**
 * Bloque de error con reintento.
 *
 * @param {object}  props               - Propiedades.
 * @param {string} [props.message]      - Texto descriptivo del error.
 * @param {Function} [props.onRetry]    - Callback para reintentar la petición.
 * @param {string} [props.emoji]        - Icono decorativo (error no rompe la UI).
 * @returns {JSX.Element} Sección de error con botón de acción.
 */
export default function ErrorMessage({ message = 'Ocurrió un error inesperado.', onRetry = null }) {
  return (
    <div className="state-box state-error" role="alert">
      <span className="state-emoji" aria-hidden="true">
        ⚠️
      </span>
      <p className="state-text">{message}</p>
      {/* Solo se renderiza el botón si se provee un manejador de reintento. */}
      {typeof onRetry === 'function' && (
        <button type="button" className="btn btn-ghost" onClick={onRetry}>
          🔄 Reintentar
        </button>
      )}
    </div>
  );
}