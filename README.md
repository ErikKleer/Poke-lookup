# poke-lookup

> Built during MLH Global Hack Week: Open Source Week, using Grok Build.

A small Vite + TypeScript app that looks up a Pokémon by name using [PokéAPI](https://pokeapi.co/). A search shows the name, sprite, types and base stats.

## Features

- **Search by name** with loading and "Pokémon not found" states.
- **Recent searches:** the last 5 successful lookups are saved in `localStorage` and can be clicked to search again.
- **Typed API client:** `src/api.ts` exposes a generic `request<T>(path)` that returns a `Result<T>` union (`{ ok: true, data }` or `{ ok: false, error }`), so every call site has to handle errors.
- **Strict TypeScript:** `strict` and `noUncheckedIndexedAccess` are on in `tsconfig.json`.

## Tech stack

TypeScript · Vite · PokéAPI (no framework)

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Project structure

```
src/api.ts     # typed request<T> helper and Pokémon types
src/main.ts    # UI: search form, results, recent searches
src/style.css
index.html
```
