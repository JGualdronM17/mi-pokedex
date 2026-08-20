// ============================================================================
//  Pokedex JG - Setup script (instala dependencias de backend y frontend)
//  ---------------------------------------------------------------------------
//  Un solo comando prepara todo el proyecto:
//     npm run setup
// ============================================================================

import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';

/**
 * Instala dependencias en un subproyecto mostrando el comando ejecutado.
 *
 * @param {string} folder - Carpeta del subproyecto ("backend" | "frontend").
 */
function install(folder) {
  const dir = path.join(root, folder);
  console.log(`\n>>> Instalando dependencias de ${folder}...`);
  // `stdio: 'inherit'` deja ver el progreso de npm en la terminal del usuario.
  execSync(`"${npmBin}" --prefix "${dir}" install --no-audit --no-fund`, {
    stdio: 'inherit',
    cwd: root,
  });
}

// Instalación en orden: backend primero (lógico), luego frontend (el más lento).
install('backend');
install('frontend');

console.log('\n==================================================');
console.log('  Setup completado. Siguiente paso:  npm run dev');
console.log('==================================================');