// ============================================================================
//  main.jsx - Punto de entrada del Frontend React
//  ---------------------------------------------------------------------------
//  Monta la raíz de React en el DOM y carga los estilos globales.
//  Aquí SOLO se configura el renderizado inicial; la lógica vive en App.
// ============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// Estilos globales de toda la aplicación (variables, reset, layout base).
import './styles/global.css';

/**
 * Localiza el contenedor raíz definido en index.html.
 * Si no existiera (HTML mal modificado) lanzamos un error claro de desarrollo.
 */
const rootElement = document.getElementById('root');

if (!rootElement) {
  // Nunca dejar una pantalla en blanco silenciosa: error visible en consola.
  throw new Error('No se encontró el contenedor #root en index.html.');
}

// React 18: createRoot maneja el nuevo modelo concurrente.
const root = ReactDOM.createRoot(rootElement);

// StrictMode ayuda a detectar efectos con fugas en desarrollo.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);