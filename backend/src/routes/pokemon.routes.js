// ============================================================================
//  CAPA DE RUTAS - pokemon.routes.js
//  ---------------------------------------------------------------------------
//  Define el contrato HTTP público del backend (API Gateway).
//  Cada ruta delega en un controlador; aquí SOLO se declaran
//  los endpoints y sus métodos permitidos.
// ============================================================================

import { Router } from 'express';
import { pokemonController } from '../controllers/pokemon.controller.js';

// Router independiente que luego se monta en la app principal.
const router = Router();

// --- Catálogo con paginación (Nivel 2/3) -----------------------------------
// GET /api/pokemon?limit=20&offset=0
router.get('/pokemon', pokemonController.getPokemonList);

// --- Detalle completo de un Pokémon por ID o nombre -------------------------
// GET /api/pokemon/:idOrName
router.get('/pokemon/:idOrName', pokemonController.getPokemonDetail);

// --- Cadena evolutiva de un Pokémon (Nivel 3) -------------------------------
// GET /api/pokemon/:idOrName/evolutions
// NOTA: se registra ANTES de la ruta genérica anterior para ganar de patrón.
router.get('/pokemon/:idOrName/evolutions', pokemonController.getPokemonEvolutions);

// --- Búsqueda incremental por prefijo (Nivel 3) -----------------------------
// GET /api/search?prefix=p&limit=100
router.get('/search', pokemonController.searchPokemon);

// --- Tipos disponibles (Nivel 2 - filtro) -----------------------------------
// GET /api/types
router.get('/types', pokemonController.getPokemonTypes);

// --- Pokémon de un tipo específico (Nivel 2) --------------------------------
// GET /api/type/:typeName
router.get('/type/:typeName', pokemonController.getPokemonsByType);

// --- Resolución de favoritos por IDs (Nivel 3) ------------------------------
// GET /api/favorites?ids=25,6,150
router.get('/favorites', pokemonController.getPokemonFavorites);

export default router;