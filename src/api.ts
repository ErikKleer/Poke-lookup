const API_ROOT = "https://pokeapi.co/api/v2";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/** Fields the lookup screen reads from a PokéAPI Pokémon resource. */
export type Pokemon = {
  name: string;
  sprites: {
    front_default: string | null;
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
};

export async function request<T>(path: string): Promise<Result<T>> {
  try {
    const response = await fetch(`${API_ROOT}${path}`);

    if (response.status === 404) {
      return { ok: false, error: "Pokémon not found" };
    }

    if (!response.ok) {
      return { ok: false, error: `Something went wrong (${response.status}).` };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Could not reach PokéAPI. Check your connection and try again." };
  }
}

export function fetchPokemon(name: string): Promise<Result<Pokemon>> {
  const slug = name.trim().toLowerCase();
  if (!slug) {
    return Promise.resolve({ ok: false, error: "Enter a Pokémon name." });
  }

  return request<Pokemon>(`/pokemon/${encodeURIComponent(slug)}`);
}
