# 🔴 Pokédex JG

**Pokédex web Full-Stack creada por [Juan Gualdrón]** para el **Nivel 3 (Avanzado)** de la *Clase 6 — Consumo de APIs (LPR07304)*.

Diseño **100% original** y responsive, con **Backend proxy (Node.js/Express)** que actúa como API Gateway: **el frontend NUNCA consume la PokeAPI directamente**.

---

## 🧭 Arquitectura

```
┌─────────────┐   fetch('/api/...')   ┌──────────────────┐   https     ┌─────────────┐
│  Frontend    │ ───────────────────▶ │  Backend Express  │ ─────────▶ │   PokeAPI   │
│  React+Vite   │                     │   (proxy/gateway) │ ◀───────── │  (proveedor)│
│  :5173       │ ◀─────────────────── │  :4000            │   JSON     └─────────────┘
└─────────────┘      JSON normalizado └──────────────────┘
```

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| **Frontend** | React 18 + Vite + CSS Grid/Flexbox | UI original, hooks propios, estados de carga/error/vacío |
| **Backend** | Node.js + Express (ESM) | Proxy único a PokeAPI, normalización de datos, caché del catálogo, errores tipados |
| **Proveedor** | PokeAPI v2 (pública, sin API key) | Datos oficiales de Pokémon |

> **Regla de oro:** solo el backend habla con la PokeAPI. El frontend solo conoce `/api/*` (en dev Vite lo redirige al backend vía proxy).

---

## 📦 Estructura del proyecto

```
pokedex-jg/
├── package.json              # Scripts raíz (setup, dev, build)
├── README.md
├── .gitignore
├── scripts/
│   ├── setup.mjs             # Instala deps de ambos subproyectos
│   └── dev.mjs               # Arranca backend + frontend juntos
│
├── backend/                  # ─── API Gateway ───
│   ├── .env.example          # Plantilla de variables de entorno
│   └── src/
│       ├── server.js         # Arranque del servidor (listen + shutdown)
│       ├── app.js            # Middlewares, CORS, rutas, 404 y error global
│       ├── config/env.js     # Config centralizada (lectura de .env)
│       ├── routes/           # Capa de rutas (contrato HTTP)
│       ├── controllers/      # Capa de controladores (valida y responde)
│       ├── services/         # Capa de servicios (PokeAPI + normalización)
│       └── utils/            # Cliente HTTP con timeout/retries/errores tipados
│
└── frontend/                 # ─── UI React ───
    ├── vite.config.js        # Proxy /api → localhost:4000
    ├── index.html
    └── src/
        ├── main.jsx          # Punto de entrada React
        ├── App.jsx           # Orquestador global de estado
        ├── api/client.js     # Único puente HTTP del frontend
        ├── hooks/            # useFetch (propio), useDebounce, useFavorites
        ├── components/       # Header, SearchBar, Grid, Card, Detail, Evolutions,
        │                     # Compare, Pagination, Favorites, Loader, Empty, Error...
        ├── utils/            # typeColors.js + formatters.js
        └── styles/global.css # Tema oscuro original (CSS Grid/Flexbox)
```

---

## 🚀 Cómo ejecutarlo

> Requisito: **Node.js ≥ 18** (probado con Node v24).

### Opción A — Todo con un comando (recomendado)

```bash
# 1. Instalar dependencias (backend + frontend)
npm run setup

# 2. Arrancar AMBOS servidores
npm run dev
```

Abre **http://localhost:5173** (frontend) — el backend queda en **http://localhost:4000**.

### Opción B — Terminales separadas

```bash
# Terminal 1: backend
cd backend && npm install && npm run dev

# Terminal 2: frontend
cd frontend && npm install && npm run dev
```

### Variables de entorno (opcional)

1. `cd backend`
2. `Copy-Item .env.example .env` y ajusta si lo necesitas (`PORT`, `POKEAPI_BASE_URL`). El `.env` **nunca** se sube a Git.

---

## 🔌 Endpoints del Backend (API Gateway)

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/health` | Estado del servicio |
| `GET` | `/api/pokemon?limit=20&offset=0` | Catálogo paginado |
| `GET` | `/api/pokemon/:idOrName` | Detalle completo normalizado |
| `GET` | `/api/pokemon/:idOrName/evolutions` | Cadena evolutiva |
| `GET` | `/api/search?prefix=pi` | Búsqueda incremental por prefijo |
| `GET` | `/api/types` | Tipos disponibles |
| `GET` | `/api/type/:typeName` | Pokémon de un tipo |
| `GET` | `/api/favorites?ids=25,6,150` | Resolución de favoritos (catálogo cacheado) |

---

## ✅ Funcionalidades por nivel del PDF

### Nivel 1 — Básico
- Búsqueda de Pokémon por nombre/ID ✔
- Imagen, nombre, ID, tipos y stats ✔
- Error si no existe (404 → mensaje claro) ✔
- Estado "Cargando…" con spinner ✔

### Nivel 2 — Intermedio
- Grid inicial de 20 Pokémon al cargar ✔
- Filtrar por tipo (fire, water, grass…) ✔
- **Comparar 2 Pokémon lado a lado** ✔
- **Toggle SHINY** (`front_shiny`) ✔ — funciona también en grid y evoluciones
- Diseño responsive (CSS Grid/Flexbox) ✔

### Nivel 3 — Avanzado
- `useState`/`useEffect` para el estado ✔
- **Hook `useFetch` propio y reutilizable** ✔
- **Paginación (Anterior/Siguiente)** ✔
- **Favoritos con `localStorage`** ✔ (hook `useFavorites`)
- **Evoluciones del Pokémon** ✔ (cadena completa con condiciones)
- **Barra de búsqueda con debounce** ✔ (hook `useDebounce`, 300 ms)
- **Búsqueda incremental por prefijo** ✔ (desde la primera letra, resultados ordenados por ID)

### Bonus (requisitos TUYOS implementados)
- Backend como **proxy/API Gateway**: el frontend jamás consume la PokeAPI ✔
- **Manejo de errores a cero**: try/catch, `response.ok`, status HTTP correctos (404/400/502/504/500), reintentos y timeout ✔
- **Cero código espagueti**: capas separadas (rutas → controladores → servicios → cliente HTTP) ✔
- **100% comentado** en backend y frontend ✔
- **Casos de borde**: spinners, estado vacío, errores con reintento, búsqueda sin coincidencias, sprites rotos ✔

---

## 🛡️ Manejo de errores (reducido a cero)

- **Cliente HTTP** (`utils/http-client.js`): timeout por request (AbortController), reintentos ante 5xx/red, errores **tipados** (`NOT_FOUND`, `TIMEOUT`, `SERVER_ERROR`, `NETWORK`, `PARSE`).
- **Controladores**: traducen cada tipo a su código HTTP correcto:
  - 404 → recurso inexistente · 400 → petición inválida
  - 502 → el proveedor falló · 504 → timeout del proveedor
  - 500 → error interno nunca expuesto (stack oculto).
- **Frontend**: `useFetch` centraliza loading/error y cada estado tiene UI (spinner, mensaje + "Reintentar", "Sin resultados").

---

## 🧩 Notas de seguridad (clase 6)

- Sin API keys hardcodeadas: la URL base vive en `.env` (plantilla `.env.example`).
- `.env` y `node_modules/` están en `.gitignore`.
- El backend devuelve solo los campos que la UI necesita (normalización = menos superficie expuesta).

---

## 👤 Autor

**Juan Gualdrón** — LPR07304 · UJAP · 2026-2CR
*Datos cortesía de [PokeAPI](https://pokeapi.co) (100% gratuita, sin registro).*