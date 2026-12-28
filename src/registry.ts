import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  GenreFamilyId,
  GenreFamilyInfo,
  GenreRegistry,
  GenreRegistryEntry,
  GenreRole,
} from "./types.js";

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(CURRENT_DIR, "..");

let cachedRegistry: GenreRegistry | null = null;
let cachedById: Map<string, GenreRegistryEntry> | null = null;

export function getRepoRoot(): string {
  return REPO_ROOT;
}

export function getSchemasDir(): string {
  return path.join(REPO_ROOT, "schemas");
}

export function getGenresDir(): string {
  return path.join(REPO_ROOT, "schemas", "genres");
}

export function getSkillDir(): string {
  return path.join(REPO_ROOT, "skills", "gamespec");
}

export function loadRegistry(forceReload = false): GenreRegistry {
  if (!cachedRegistry || forceReload) {
    const registryPath = path.join(getGenresDir(), "registry.json");
    const raw = readFileSync(registryPath, "utf8");
    cachedRegistry = JSON.parse(raw) as GenreRegistry;
    cachedById = new Map(cachedRegistry.genres.map((entry) => [entry.id, entry]));
  }
  return cachedRegistry;
}

export function getGenreById(id: string): GenreRegistryEntry | undefined {
  loadRegistry();
  return cachedById?.get(id);
}

export function isRegisteredGenre(id: string): boolean {
  return getGenreById(id) !== undefined;
}

export function listFamilies(): GenreFamilyInfo[] {
  return [...loadRegistry().families];
}

export function listGenres(filter?: {
  family?: GenreFamilyId | string;
  role?: GenreRole;
}): GenreRegistryEntry[] {
  const genres = loadRegistry().genres;
  return genres.filter((entry) => {
    if (filter?.family && entry.family !== filter.family) {
      return false;
    }
    if (filter?.role && !entry.roles.includes(filter.role)) {
      return false;
    }
    return true;
  });
}

export function loadGenreSchema(id: string): Record<string, unknown> {
  const entry = getGenreById(id);
  if (!entry) {
    throw new Error(`Unknown genre id: "${id}"`);
  }
  const fullPath = path.join(REPO_ROOT, entry.schemaPath);
  return JSON.parse(readFileSync(fullPath, "utf8")) as Record<string, unknown>;
}
