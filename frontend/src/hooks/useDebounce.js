// ============================================================================
//  HOOK useDebounce - Nivel 3 (barra de búsqueda con debounce)
//  ---------------------------------------------------------------------------
//  Retrasa la propagación de un valor que cambia rápido (tecleo del usuario).
//  Evita disparar cientos de requests al backend por cada tecla escrita.
//  Uso típico:
//    const [text, setText] = useState('');
//    const debounced = useDebounce(text, 300);   // solo 1 request cada 300ms.
// ============================================================================

import { useEffect, useState } from 'react';

/**
 * Devuelve una copia de `value` que "viaja" en el tiempo: el valor devuelto
 * solo cambia tras `delay` ms sin nuevas modificaciones.
 *
 * @param {unknown} value - Valor reactivo que cambia rápido (input del usuario).
 * @param {number}  delay - Milisegundos de espera antes de propagar (default 300).
 * @returns {unknown} El valor "estabilizado" tras el debounce.
 */
export function useDebounce(value, delay = 300) {
  // Estado espejo que sí refleja el cambio, pero solo cuando calma el tecleo.
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Programamos la "liberación" del valor dentro de delay ms.
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: si el valor cambia antes de delay, cancelamos el timer previo.
    // Este patrón es lo que convierte N tecleos en UNA sola actualización.
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}