// ============================================================================
//  Pokedex JG - Dev script (arranca backend + frontend juntos)
//  ---------------------------------------------------------------------------
//  Levanta ambos procesos del proyecto con un solo comando:
//     npm run dev
//  El backend escucha en :4000 y el frontend Vite en :5173 (con proxy /api).
//  Sin dependencias externas: usa node:child_process puro.
// ============================================================================

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Directorio raíz del monorepo (este archivo está en pokedex-jg/scripts/dev.mjs).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = path.join(root, 'backend');
const frontendDir = path.join(root, 'frontend');

/**
 * Arranca un proceso npm con prefijo de logs y color.
 *
 * @param {string[]} args  - Argumentos del comando npm (ej. ["run","dev"]).
 * @param {string}   cwd   - Directorio de trabajo.
 * @param {string}   label - Etiqueta del log.
 * @returns {import('node:child_process').ChildProcess}
 */
function start(args, cwd, label) {
  // En Windows el ejecutable npm es npm.cmd y necesita pasar por el shell
  // (cmd.exe) para resolver el wrapper .cmd correctamente.
  const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const child = spawn(npmBin, args, { cwd, shell: process.platform === 'win32' });

  // Prefijo cada línea de stdout para distinguir qué servidor la emite.
  child.stdout.on('data', (chunk) => {
    chunk.toString().split('\n').filter(Boolean).forEach((line) => {
      console.log(`[${label}] ${line}`);
    });
  });
  child.stderr.on('data', (chunk) => {
    chunk.toString().split('\n').filter(Boolean).forEach((line) => {
      console.error(`[${label}] ${line}`);
    });
  });
  child.on('exit', (code) => {
    console.error(`[${label}] proceso terminado (exit ${code})`);
  });
  return child;
}

console.log('==================================================');
console.log('  Pokedex JG - Modo desarrollo');
console.log('  Frontend : http://localhost:5173');
console.log('  Backend  : http://localhost:4000/api');
console.log('  (Pulsa Ctrl+C en cualquier terminal para salir)');
console.log('==================================================');

// Levantamos AMBOS servidores en paralelo.
start(['run', 'dev'], backendDir, 'backend ');
start(['run', 'dev'], frontendDir, 'frontend');