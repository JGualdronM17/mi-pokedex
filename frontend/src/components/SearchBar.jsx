// ============================================================================
//  Componente: SearchBar
//  ---------------------------------------------------------------------------
//  Input de búsqueda INCREMENTAL (Nivel 3): el valor crudo se propaga al
//  padre inmediatamente (para el buscador con debounce) y además muestra un
//  estado visual de "escribiendo".
//
//  El DEBOUNCE se aplica en el padre (App.jsx) vía el hook useDebounce;
//  aquí solo se captura el texto y se permite limpiarlo.
// ============================================================================

import { useEffect, useRef } from 'react';

/**
 * Barra de búsqueda con botón de limpiar y auto-foco.
 *
 * @param {object}  props                - Propiedades.
 * @param {string}  props.value          - Texto actual del input (controlado).
 * @param {Function} props.onChange      - Callback al teclear (recibe string).
 * @param {Function} props.onClear       - Callback al limpiar.
 * @param {string} [props.placeholder]   - Texto de ayuda dentro del input.
 * @returns {JSX.Element} Input + botón de limpiar.
 */
export default function SearchBar({ value, onChange, onClear, placeholder = 'Buscar Pokémon…' }) {
  // Referencia al input para restaurar el foco tras limpiar (UX pulida).
  const inputRef = useRef(null);

  // Auto-foco inicial: la búsqueda es la acción principal de la Pokédex.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /**
   * Limpia la búsqueda y devuelve el foco al input para seguir tipeando.
   */
  const handleClear = () => {
    onClear();
    inputRef.current?.focus();
  };

  return (
    <div className="search-bar">
      {/* Icono decorativo de lupa (no interactivo, aria-hidden). */}
      <span className="search-icon" aria-hidden="true">
        🔍
      </span>
      {/* Input controlado: cada tecla dispara onChange -> parent setState. */}
      <input
        ref={inputRef}
        type="text"
        className="search-input"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        spellCheck="false"
        aria-label="Buscar Pokémon por nombre"
      />
      {/* Botón de limpiar visible solo cuando hay texto (evita ruido visual). */}
      {value && (
        <button type="button" className="search-clear" onClick={handleClear} aria-label="Limpiar búsqueda">
          ✕
        </button>
      )}
    </div>
  );
}