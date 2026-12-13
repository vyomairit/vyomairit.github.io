import DOMPurify from "dompurify";

/**
 * Read-only, unauthenticated calls to the GitHub REST API for the project
 * pages: a repo's headline numbers and its README rendered to HTML.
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

export type ReadmeResult =
  | { status: "ready"; html: string; path: string }
  | { status: "missing" }
  | { status: "error"; message: string };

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

const failure = (res: Response): string =>
  res.status === 403 || res.status === 429
    ? "GitHub's hourly limit for anonymous visitors is used up. Try again later, or read it on GitHub."
    : `GitHub answered ${res.status}.`;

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

const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * Sanitise GitHub's rendered README and make it work away from github.com:
 * relative images load from raw.githubusercontent.com, relative links open the
 * file on GitHub, and every outside link opens in a new tab. In-page anchors
 * ("#install") are left for the component to scroll to.
 */
const prepare = (html: string, ref: RepoRef): { html: string; path: string } => {
  const fragment =
    DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, RETURN_DOM_FRAGMENT: true }) ??
    document.createDocumentFragment();
  const root = fragment.querySelector("[data-path]");
  const path = root?.getAttribute("data-path") ?? "README.md";
  const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  const raw = `https://raw.githubusercontent.com/${ref.owner}/${ref.repo}/HEAD/${dir}`;
  const blob = `https://github.com/${ref.owner}/${ref.repo}/blob/HEAD/${dir}`;

  fragment.querySelectorAll("img[src]").forEach((img) => {
    const src = img.getAttribute("src") ?? "";
    if (!ABSOLUTE.test(src)) img.setAttribute("src", new URL(src, raw).href);
    img.setAttribute("loading", "lazy");
  });

  fragment.querySelectorAll("a[href]").forEach((a) => {
    const href = a.getAttribute("href") ?? "";
    if (href.startsWith("#")) return;
    if (!ABSOLUTE.test(href)) a.setAttribute("href", new URL(href, blob).href);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
  });

  // The heading anchors are empty once their SVG icons are stripped.
  fragment.querySelectorAll("a.anchor").forEach((a) => {
    if (!a.textContent?.trim()) a.setAttribute("aria-hidden", "true");
  });

  const box = document.createElement("div");
  box.append(fragment);
  return { html: box.innerHTML, path };
};

/** The repo's README as safe HTML, or why there isn't one. */
export const getReadme = (ref: RepoRef): Promise<ReadmeResult> =>
  cached<ReadmeResult>(
    key(ref, "readme"),
    async () => {
      try {
        const res = await fetch(`${API}/repos/${ref.owner}/${ref.repo}/readme`, {
          headers: { Accept: "application/vnd.github.html+json" },
        });
        if (res.status === 404) return { status: "missing" };
        if (!res.ok) return { status: "error", message: failure(res) };
        return { status: "ready", ...prepare(await res.text(), ref) };
      } catch {
        return { status: "error", message: "Couldn't reach GitHub." };
      }
    },
    (v) => v.status !== "error"
  );
