import "./style.css";
import { fetchPokemon, type Pokemon } from "./api.ts";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("Missing #app");
}

app.innerHTML = `
  <main>
    <header>
      <h1>poke-lookup</h1>
      <p>Search a Pokémon by name.</p>
    </header>
    <form id="search-form">
      <label for="name">Name</label>
      <div class="row">
        <input id="name" name="name" type="search" autocomplete="off" placeholder="e.g. pikachu" required />
        <button type="submit">Search</button>
      </div>
    </form>
    <div id="recent" hidden>
      <p>Recent searches</p>
      <ul></ul>
    </div>
    <p id="status" role="status" aria-live="polite"></p>
    <section id="result" hidden></section>
  </main>
`;

const form = app.querySelector<HTMLFormElement>("#search-form");
const input = app.querySelector<HTMLInputElement>("#name");
const button = app.querySelector<HTMLButtonElement>("button");
const status = app.querySelector<HTMLParagraphElement>("#status");
const result = app.querySelector<HTMLElement>("#result");
const recent = app.querySelector<HTMLDivElement>("#recent");
const recentList = recent?.querySelector("ul");

if (!form || !input || !button || !status || !result || !recent || !recentList) {
  throw new Error("Missing search UI");
}

const nameInput = input;
const searchButton = button;
const statusEl = status;
const resultEl = result;
const recentEl = recent;
const recentListEl = recentList;

const STORAGE_KEY = "poke-lookup:recent";
const MAX_RECENT = 5;

let requestId = 0;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  void lookup(nameInput.value);
});

async function lookup(rawName: string): Promise<void> {
  const id = ++requestId;
  setLoading(true);
  statusEl.textContent = "Looking up…";
  statusEl.className = "loading";
  resultEl.hidden = true;
  resultEl.replaceChildren();

  const response = await fetchPokemon(rawName);
  if (id !== requestId) {
    return;
  }

  setLoading(false);

  if (!response.ok) {
    statusEl.textContent = response.error;
    statusEl.className = "error";
    return;
  }

  statusEl.textContent = "";
  statusEl.className = "";
  rememberSearch(response.data.name);
  renderPokemon(response.data);
}

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

function rememberSearch(name: string): void {
  const slug = name.trim().toLowerCase();
  if (!slug) {
    return;
  }
  const next = [slug, ...loadRecent().filter((item) => item !== slug)].slice(0, MAX_RECENT);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  renderRecent(next);
}

function renderRecent(names: string[]): void {
  recentListEl.replaceChildren();
  recentEl.hidden = names.length === 0;

  for (const name of names) {
    const item = document.createElement("li");
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "recent";
    chip.textContent = name;
    chip.addEventListener("click", () => {
      nameInput.value = name;
      void lookup(name);
    });
    item.append(chip);
    recentListEl.append(item);
  }
}

renderRecent(loadRecent());

function setLoading(loading: boolean): void {
  nameInput.disabled = loading;
  searchButton.disabled = loading;
  searchButton.textContent = loading ? "Searching…" : "Search";
  for (const chip of recentListEl.querySelectorAll("button")) {
    chip.disabled = loading;
  }
}

function renderPokemon(pokemon: Pokemon): void {
  const heading = document.createElement("h2");
  heading.textContent = pokemon.name;

  const figure = document.createElement("figure");
  const sprite = pokemon.sprites.front_default;
  if (sprite) {
    const image = document.createElement("img");
    image.src = sprite;
    image.alt = `${pokemon.name} sprite`;
    image.width = 96;
    image.height = 96;
    figure.append(image);
  } else {
    const missing = document.createElement("p");
    missing.textContent = "No sprite available.";
    figure.append(missing);
  }

  const typesHeading = document.createElement("h3");
  typesHeading.textContent = "Types";
  const types = document.createElement("ul");
  types.className = "types";
  for (const entry of pokemon.types) {
    const item = document.createElement("li");
    item.textContent = entry.type.name;
    types.append(item);
  }

  const statsHeading = document.createElement("h3");
  statsHeading.textContent = "Base stats";
  const stats = document.createElement("dl");
  for (const entry of pokemon.stats) {
    const term = document.createElement("dt");
    term.textContent = entry.stat.name.replaceAll("-", " ");
    const value = document.createElement("dd");
    value.textContent = String(entry.base_stat);
    stats.append(term, value);
  }

  resultEl.replaceChildren(heading, figure, typesHeading, types, statsHeading, stats);
  resultEl.hidden = false;
}
