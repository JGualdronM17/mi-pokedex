// ============================================================================
//  App.jsx - Orquestador principal de la Pokedex JG
//  ---------------------------------------------------------------------------
//  Centraliza TODO el estado global y orquesta los componentes:
//    - Búsqueda incremental con DEBOUNCE (Nivel 3).
//    - Catálogo paginado (Anterior/Siguiente, Nivel 3).
//    - Filtro por tipo (Nivel 2).
//    - Detalle + evoluciones (Niveles 1 y 3).
//    - Comparador lado a lado (Nivel 2).
//    - Favoritos con localStorage (Nivel 3).
//    - Toggle SHINY (Nivel 2).
//  La UI nunca pierde el control: loading -> error -> vacío -> datos.
// ============================================================================

import { useEffect, useMemo, useState } from 'react';
import { useFetch } from './hooks/useFetch.js';
import { useDebounce } from './hooks/useDebounce.js';
import { useFavorites } from './hooks/useFavorites.js';
import { pokeapi } from './api/pokeapi.client.js';

import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import TypeFilter from './components/TypeFilter.jsx';
import PokemonGrid from './components/PokemonGrid.jsx';
import Pagination from './components/Pagination.jsx';
import PokemonDetail from './components/PokemonDetail.jsx';
import ComparePanel from './components/ComparePanel.jsx';
import FavoritesPanel from './components/FavoritesPanel.jsx';

// Tamaño de página del catálogo (requisito Nivel 2: grid inicial de 20).
const PER_PAGE = 20;
// Retardo del debounce de búsqueda en milisegundos (Nivel 3).
const SEARCH_DEBOUNCE_MS = 300;

export default function App() {
  // ----------------------- Estado global de UI -------------------------------
  // Página actual del catálogo (0-indexed; 20 Pokémon por página).
  const [page, setPage] = useState(0);
  // Texto crudo del buscador (cambia con cada tecla).
  const [searchText, setSearchText] = useState('');
  // Valor "estabilizado" del buscador tras el debounce (el que dispara fetch).
  const debouncedSearch = useDebounce(searchText, SEARCH_DEBOUNCE_MS);
  // Filtro de tipo activo (null = sin filtro).
  const [selectedType, setSelectedType] = useState(null);
  // Identificador del Pokémon cuyo detalle se muestra (null = cerrado).
  const [selectedIdentifier, setSelectedIdentifier] = useState(null);
  // Toggle global de sprites shiny.
  const [shinyOn, setShinyOn] = useState(false);
  // Paneles flotantes abiertos.
  const [compareOpen, setCompareOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  // ----------------------- Favoritos (localStorage) --------------------------
  // Hook propio: lista persistida + helpers (Nivel 3).
  const { favorites, isFavorite, toggleFavorite, clearFavorites } = useFavorites();

  // ----------------------- Modo actual de la pantalla ------------------------
  // Búsqueda activa si hay al menos 1 carácter confirmado por el debounce.
  const isSearching = debouncedSearch.trim().length > 0;
  // Filtro por tipo activo si hay tipo elegido y no se está buscando.
  const isFilteringByType = Boolean(selectedType) && !isSearching;

  // ----------------------- Datos del catálogo ---------------------------------
  // Página del catálogo (browse). DEPENDEN de `page`; se recarga al paginar.
  const catalog = useFetch(
    () => pokeapi.list(PER_PAGE, page * PER_PAGE),
    [page],
    !isSearching && !isFilteringByType,
  );

  // Resultados de la búsqueda incremental (por prefijo). DEPENDEN del debounce.
  const search = useFetch(
    () => pokeapi.search(debouncedSearch.trim()),
    [debouncedSearch],
    isSearching,
  );

  // Pokémon de un tipo específico (Nivel 2). DEPENDEN del tipo elegido.
  const byType = useFetch(
    () => pokeapi.byType(selectedType),
    [selectedType],
    isFilteringByType,
  );

  // Catálogo de tipos para el <select> (una sola carga al montar).
  const typesData = useFetch(() => pokeapi.types(), [], true);

  // ----------------------- Derivación de datos visibles -----------------------
  const visiblePokemons = useMemo(() => {
    if (isSearching) return search.data || [];
    if (isFilteringByType) return byType.data || [];
    return catalog.data?.items || [];
  }, [isSearching, isFilteringByType, search.data, byType.data, catalog.data]);

  const emptyMessage = useMemo(() => {
    if (isSearching) {
      return `No hay Pokémon cuyo nombre empiece con "${debouncedSearch.trim()}".`;
    }
    if (isFilteringByType) {
      return `No hay Pokémon de tipo "${selectedType}".`;
    }
    return 'No hay Pokémon en esta página.';
  }, [isSearching, isFilteringByType, debouncedSearch, selectedType]);

  const loading = isSearching ? search.loading : isFilteringByType ? byType.loading : catalog.loading;
  const error = isSearching ? search.error : isFilteringByType ? byType.error : catalog.error;

  // ----------------------- Sincronización entre modos -------------------------
  // Cambiar el filtro de tipo limpia la búsqueda (modos excluyentes simples).
  // Cambiar la búsqueda quita el filtro de tipo. Ambos reinician la página.
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, selectedType]);

  // ----------------------- Handlers e2e de UI ---------------------------------
  /**
   * Abre el detalle de un Pokémon (desde grid, búsqueda o favoritos).
   *
   * @param {object} pokemon - Objeto con al menos `id` (el modal busca el resto).
   */
  const openDetail = (pokemon) => {
    setSelectedIdentifier(pokemon?.id ?? pokemon);
  };

  /**
   * Alterna la presencia de un Pokémon en favoritos (add/remove, sin dup).
   *
   * @param {number} id - ID del Pokémon a alternar.
   */
  const handleToggleFavorite = (id) => {
    // Delega directamente en el hook de favoritos (estado + localStorage).
    toggleFavorite(id);
  };

  return (
    <div className="app-shell">
      {/* ================================================================ */}
      {/* AMBIENTE DE FONDO: tintes cálidos fijos (sin animación) + grano. */}
      {/* ================================================================ */}
      <div className="ambience" aria-hidden="true">
        <span className="glow glow--gold" />
        <span className="glow glow--clay" />
      </div>
      <div className="paper-grain" aria-hidden="true" />

      {/* ================================================================ */}
      {/* CABECERA: marca Pokedex JG + controles globales (shiny/favs).   */}
      {/* ================================================================ */}
      <Header
        shinyOn={shinyOn}
        onToggleShiny={() => setShinyOn((prev) => !prev)}
        favoritesCount={favorites.length}
        favoritesOpen={favoritesOpen}
        onToggleFavorites={() => {
          // Al abrir/cerrar el panel; si se abre, se cierra el comparador.
          setFavoritesOpen((prev) => !prev);
          setCompareOpen(false);
        }}
      />

      {/* ================================================================ */}
      {/* BARRA DE HERRAMIENTAS: búsqueda, filtro de tipo, comparador.     */}
      {/* ================================================================ */}
      <div className="toolbar">
        <SearchBar
          value={searchText}
          onChange={(value) => {
            // Al teclear limpiamos el filtro de tipo (los modos no se mezclan).
            if (selectedType) setSelectedType(null);
            setSearchText(value);
          }}
          onClear={() => setSearchText('')}
        />
        <TypeFilter
          types={typesData.data || []}
          value={selectedType}
          onChange={(type) => {
            // Al elegir tipo limpiamos el buscador (modos excluyentes).
            setSearchText('');
            setSelectedType(type);
          }}
        />
        <button
          type="button"
          className={`btn btn-compare ${compareOpen ? 'is-active' : ''}`}
          onClick={() => {
            setCompareOpen((prev) => !prev);
            setFavoritesOpen(false);
          }}
        >
          ⚔️ Comparar
        </button>
      </div>

      {/* ================================================================ */}
      {/* CONTENIDO PRINCIPAL: grid + paginación + estados.                */}
      {/* ================================================================ */}
      <main className="main-content">
        {/* Indicador del modo actual, para que el usuario entienda qué ve. */}
        <p className="mode-banner">
          {isSearching
            ? `Buscando por prefijo «${debouncedSearch.trim()}»`
            : isFilteringByType
              ? `Mostrando Pokémon de tipo «${selectedType}»`
              : 'Todos los Pokémon'}
        </p>

        <PokemonGrid
          pokemons={visiblePokemons}
          loading={loading}
          error={error}
          shinyOn={shinyOn}
          onRetry={isSearching ? search.refetch : isFilteringByType ? byType.refetch : catalog.refetch}
          onOpen={openDetail}
          onToggleFavorite={handleToggleFavorite}
          isFavorite={isFavorite}
          emptyMessage={emptyMessage}
          emptyTitle={isSearching ? 'Sin coincidencias' : 'Lista vacía'}
        />

        {/* Paginación SOLO en modo navegación (Anterior/Siguiente - Nivel 3). */}
        {!isSearching && !isFilteringByType && (
          <Pagination
            page={page}
            perPage={PER_PAGE}
            total={catalog.data?.total || 0}
            onPageChange={setPage}
          />
        )}
      </main>

      {/* ================================================================ */}
      {/* PANELES FLOTANTES: favoritos, comparador y detalle.               */}
      {/* ================================================================ */}
      <FavoritesPanel
        favorites={favorites}
        shinyOn={shinyOn}
        isOpen={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        onToggleFavorite={handleToggleFavorite}
        onClearFavorites={clearFavorites}
        onOpen={openDetail}
        isFavorite={isFavorite}
      />

      {compareOpen && <ComparePanel shinyOn={shinyOn} onClose={() => setCompareOpen(false)} />}

      <PokemonDetail
        identifier={selectedIdentifier}
        shinyOn={shinyOn}
        isFavorite={isFavorite(Number(selectedIdentifier))}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setSelectedIdentifier(null)}
        // Al pulsar una etapa de la evolución, abrimos el detalle de esa etapa.
        onSelectEvolution={(stage) => setSelectedIdentifier(stage.id)}
      />

      {/* Pie discreto con atribución del autor. */}
      <footer className="app-footer">
        Pokédex JG — creada por <strong>Juan Gualdrón</strong> · Datos: PokeAPI (gratuita, sin API key) ·
        Backend proxy Node/Express
      </footer>
    </div>
  );
}