/**
 * Read-only, unauthenticated calls to the GitHub REST API for the project
 * pages: a repo's headline numbers.
 *
 * Unauthenticated requests are limited to 60 an hour per visitor's IP, so
 * every result (failures included) is cached for the life of the tab, and in
 * sessionStorage so a reload doesn't spend the budget again.
 */

export type RepoRef = { owner: string; repo: string };

export type RepoMeta = {
  fullName: string;
  htmlUrl: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
  pushedAt: string;
};

const API = "https://api.github.com";

/** "https://github.com/owner/repo(.git)(/tree/...)" → { owner, repo }; anything else → null. */
export const parseRepo = (url: string | null | undefined): RepoRef | null => {
  const m = /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?(?:[/?#].*)?$/i.exec(
    (url ?? "").trim()
  );
  return m?.[1] && m[2] ? { owner: m[1], repo: m[2] } : null;
};

const key = (ref: RepoRef, kind: string) => `gh:${kind}:${ref.owner}/${ref.repo}`.toLowerCase();

const memory = new Map<string, Promise<unknown>>();

const readSession = <T,>(k: string): T | null => {
  try {
    const raw = sessionStorage.getItem(k);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeSession = (k: string, value: unknown) => {
  try {
    sessionStorage.setItem(k, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: the in-memory cache still holds it */
  }
};

/** One request per key per tab; results (not thrown errors) go to sessionStorage. */
const cached = <T,>(k: string, load: () => Promise<T>, persist: (v: T) => boolean): Promise<T> => {
  const hit = memory.get(k);
  if (hit) return hit as Promise<T>;
  const stored = readSession<T>(k);
  const p = stored !== null
    ? Promise.resolve(stored)
    : load().then((v) => {
        if (persist(v)) writeSession(k, v);
        return v;
      });
  memory.set(k, p);
  // A rejected request shouldn't stick: the next page view may try again.
  p.catch(() => memory.delete(k));
  return p;
};

type RepoDto = {
  full_name: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics?: string[];
  pushed_at: string;
};

/** Repo headline numbers, or null when the repo can't be read (private, renamed, rate limited). */
export const getRepoMeta = (ref: RepoRef): Promise<RepoMeta | null> =>
  cached(
    key(ref, "meta"),
    async () => {
      try {
        const res = await fetch(`${API}/repos/${ref.owner}/${ref.repo}`, {
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!res.ok) return null;
        const d = (await res.json()) as RepoDto;
        return {
          fullName: d.full_name,
          htmlUrl: d.html_url,
          stars: d.stargazers_count ?? 0,
          forks: d.forks_count ?? 0,
          language: d.language ?? "",
          topics: Array.isArray(d.topics) ? d.topics : [],
          pushedAt: d.pushed_at ?? "",
        };
      } catch {
        return null;
      }
    },
    (v) => v !== null
  );
