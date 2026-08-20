// ============================================================================
//  Componente: Loader
//  ---------------------------------------------------------------------------
//  Spinner de carga animado (CSS puro) con mensaje opcional.
//  Requisito clase 6: el usuario NUNCA debe ver una pantalla en blanco.
// ============================================================================

/**
 * Indicador de carga.
 *
 * @param {object}  props                     - Propiedades.
 * @param {string} [props.message]            - Texto bajo el spinner.
 * @param {'s'|'m'|'l'} [props.size]          - Tamaño (default 'm').
 * @param {'inline'|'full'} [props.variant]   - Inline (en línea) o pantalla completa.
 * @returns {JSX.Element} Bloque con spinner y mensaje.
 */
export default function Loader({ message = 'Cargando…', size = 'm', variant = 'full' }) {
  return (
    <div className={`loader loader-${size} loader-${variant}`} role="status" aria-live="polite">
      {/* Círculo giratorio hecho 100% con CSS (sin imágenes, ligero). */}
      <span className="spinner" aria-hidden="true" />
      {/* Mensaje accesible que describe la carga en curso. */}
      <p className="loader-message">{message}</p>
    </div>
  );
}