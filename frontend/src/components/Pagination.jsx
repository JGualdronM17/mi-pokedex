// ============================================================================
//  Componente: Pagination
//  ---------------------------------------------------------------------------
//  Controles "Anterior / Siguiente" del Nivel 3, con indicador de página
//  actual y total de Pokémon. Deshabilita los botones en los extremos.
// ============================================================================

/**
 * Paginación inferior del catálogo.
 *
 * @param {object}  props                 - Propiedades.
 * @param {number}  props.page            - Página actual (0-indexed).
 * @param {number}  props.perPage         - Tamaño de página.
 * @param {number}  props.total           - Total de Pokémon.
 * @param {Function} props.onPageChange   - Callback con la nueva página.
 * @returns {JSX.Element} Barra de paginación.
 */
export default function Pagination({ page, perPage, total, onPageChange }) {
  // Calculo seguro: última página = suelo((total-1) / perPage).
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(page + 1, totalPages); // Visual: base 1 para humanos.
  const hasPrev = page > 0;
  const hasNext = page < totalPages - 1;

  // Rango visible de ítems: "1–20 de 1351 Pokémon".
  const from = total === 0 ? 0 : page * perPage + 1;
  const to = Math.min((page + 1) * perPage, total);

  /**
   * Navega a una página garantizando los límites [0, totalPages - 1].
   *
   * @param {number} next - Página destino.
   */
  const goTo = (next) => {
    const clamped = Math.max(0, Math.min(next, totalPages - 1));
    if (clamped !== page) {
      onPageChange(clamped);
    }
  };

  return (
    <nav className="pagination" aria-label="Paginación del catálogo">
      {/* Botón ANTERIOR (requisito literal del Nivel 3). */}
      <button
        type="button"
        className="btn btn-pagination"
        onClick={() => goTo(page - 1)}
        disabled={!hasPrev}
      >
        ← Anterior
      </button>

      {/* Información central de la página actual. */}
      <span className="pagination-info">
        Página <strong>{current}</strong> de <strong>{totalPages}</strong> · {from}–{to} de {total}
      </span>

      {/* Botón SIGUIENTE (requisito literal del Nivel 3). */}
      <button
        type="button"
        className="btn btn-pagination"
        onClick={() => goTo(page + 1)}
        disabled={!hasNext}
      >
        Siguiente →
      </button>
    </nav>
  );
}