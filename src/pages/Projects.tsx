import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { Link, NavLink, useLocation, useParams, useSearchParams } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { ArrowRight, ArrowUpRight, Close, Search } from "../components/Icons";
import ScreenshotCarousel from "../components/ScreenshotCarousel";
import StackDiagram from "../components/StackDiagram";
import { tone } from "../lib/style";
import { FEATURED_COUNT, useSiteData } from "../hooks/useSiteData";
import type { SiteProject } from "../hooks/useSiteData";
import { getReadme, getRepoMeta, parseRepo } from "../lib/github";
import type { ReadmeResult, RepoMeta, RepoRef } from "../lib/github";
import "../styles/projects.css";

const usable = (url: string | null | undefined): url is string => /^https?:\/\//.test(url ?? "");

const pad = (n: number) => String(n).padStart(2, "0");

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

const monthYear = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

const compact = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n));

const useDocumentTitle = (title: string) => {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
};

/** Repo numbers for the header and "At a glance"; null until (or unless) GitHub answers. */
const useRepoMeta = (repo: RepoRef | null) => {
  const id = repo ? `${repo.owner}/${repo.repo}` : "";
  const [state, setState] = useState<{ id: string; meta: RepoMeta | null }>({ id: "", meta: null });
  useEffect(() => {
    if (!repo) return;
    let live = true;
    getRepoMeta(repo).then((meta) => live && setState({ id, meta }));
    return () => {
      live = false;
    };
    // `id` captures the repo; the object itself is rebuilt every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  return state.id === id ? state.meta : null;
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────

type SidebarProps = { projects: SiteProject[]; loading: boolean; active?: SiteProject | undefined };

const Sidebar = ({ projects, loading, active }: SidebarProps) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();

  // Picking a project on a phone closes the list again.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  const q = query.trim().toLowerCase();
  const matches = (p: SiteProject) =>
    !q || p.name.toLowerCase().includes(q) || p.technologies.some((t) => t.toLowerCase().includes(q));
  const groups = [
    { label: "Featured", items: projects.slice(0, FEATURED_COUNT).map((p, i) => ({ p, n: i + 1 })) },
    { label: "More projects", items: projects.slice(FEATURED_COUNT).map((p, i) => ({ p, n: i + 1 + FEATURED_COUNT })) },
  ]
    .map((g) => ({ ...g, items: g.items.filter(({ p }) => matches(p)) }))
    .filter((g) => g.items.length);

  // ↑/↓ move between rows (and from the filter box into the list).
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a.pjs-item") ?? []);
    if (!links.length) return;
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    const next = at === -1 ? (e.key === "ArrowDown" ? 0 : links.length - 1) : at + (e.key === "ArrowDown" ? 1 : -1);
    links[Math.min(Math.max(next, 0), links.length - 1)]?.focus();
    e.preventDefault();
  };

  return (
    <aside className={`pjs${open ? " is-open" : ""}`} aria-label="Projects" onKeyDown={onKeyDown}>
      <div className="pjs-panel">
        <button
          type="button"
          className="pjs-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="pjs-body"
        >
          <span className="pjs-toggle-label mono">All projects · {projects.length}</span>
          <span className="pjs-toggle-current">{active?.name ?? "Choose a project"}</span>
          <ArrowRight className="pjs-toggle-icon" />
        </button>

        <div id="pjs-body" className="pjs-body">
          <div className="pjs-head">
            <Link to="/projects" className="pjs-title">
              Projects
            </Link>
            <span className="pjs-count mono">{loading && !projects.length ? "…" : projects.length}</span>
          </div>

          <label className="pjs-search">
            <Search />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name or stack"
              aria-label="Filter projects"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" className="pjs-clear" onClick={() => setQuery("")} aria-label="Clear filter">
                <Close />
              </button>
            )}
          </label>

          <div ref={listRef} className="pjs-list">
            {loading && !projects.length
              ? Array.from({ length: 5 }, (_, i) => <div key={i} className="skeleton pjs-skeleton" />)
              : groups.map((g) => (
                  <section key={g.label} className="pjs-group">
                    <h2 className="pjs-group-label mono">{g.label}</h2>
                    <ol>
                      {g.items.map(({ p, n }) => (
                        <li key={p.id}>
                          <NavLink to={`/projects/${p.slug}`} className="pjs-item">
                            <span className="pjs-n mono">{pad(n)}</span>
                            <span className="pjs-text">
                              <span className="pjs-name">{p.name}</span>
                              {p.technologies.length > 0 && (
                                <span className="pjs-tech mono">{p.technologies.slice(0, 2).join(" · ")}</span>
                              )}
                            </span>
                            {p.image_url.length > 1 && (
                              <span className="pjs-shots mono" title={`${p.image_url.length} screenshots`}>
                                {p.image_url.length}
                              </span>
                            )}
                          </NavLink>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
            {!loading && q && groups.length === 0 && (
              <p className="pjs-empty">
                Nothing matches “{query.trim()}”.{" "}
                <button type="button" className="link-u" onClick={() => setQuery("")}>
                  Clear
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

// ─── Index: a spotlight, then the rest in rank order ─────────────────────────

const TONES = ["teal", "indigo", "amber", "rose"] as const;
const toneOf = (rank: number) => tone(TONES[(rank - 1) % TONES.length] ?? "teal");

/** A project's picture: its first screenshot in a window frame, or its stack as a diagram. */
const Visual = ({ project, compact = false }: { project: SiteProject; compact?: boolean }) =>
  project.image_url[0] ? (
    <span className="pjx-window">
      <span className="pjx-window-bar" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <img src={project.image_url[0]} alt={`${project.name} screenshot`} loading="lazy" />
    </span>
  ) : (
    <StackDiagram name={project.name} technologies={project.technologies} compact={compact} />
  );

/** The technologies most projects share, for the filter row. */
const topStack = (projects: SiteProject[], count = 6) => {
  const tally = new Map<string, number>();
  projects.forEach((p) => p.technologies.forEach((t) => tally.set(t, (tally.get(t) ?? 0) + 1)));
  return [...tally.entries()]
    .filter(([, n]) => n > 1)
    .sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))
    .slice(0, count)
    .map(([t]) => t);
};

const Spotlight = ({ project }: { project: SiteProject }) => {
  const href = `/projects/${project.slug}`;
  const code = usable(project.github_url) ? project.github_url : null;
  return (
    <article className="pjx-spot" style={toneOf(1)}>
      <div className="pjx-spot-copy">
        <p className="pjx-rank mono">
          <span>01</span> Start here
        </p>
        <h2 className="pjx-spot-name">
          <Link to={href}>{project.name}</Link>
        </h2>
        <p className="pjx-spot-desc">{paragraphs(project.description)[0] ?? project.description}</p>
        <ul className="pjx-stack mono" aria-label="Stack">
          {project.technologies.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="pjx-spot-actions">
          <Link to={href} className="btn btn-primary">
            Open project <ArrowRight />
          </Link>
          {code && (
            <a href={code} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <FontAwesomeIcon icon={faGithub} /> Code
            </a>
          )}
        </div>
      </div>
      <Link to={href} className="pjx-spot-visual" tabIndex={-1} aria-hidden="true">
        {/* Phones get the compact diagram; the full one's labels get too small there. */}
        <span className="pjx-spot-full">
          <Visual project={project} />
        </span>
        <span className="pjx-spot-compact">
          <Visual project={project} compact />
        </span>
      </Link>
    </article>
  );
};

const Row = ({ project, rank }: { project: SiteProject; rank: number }) => (
  <li style={toneOf(rank)}>
    <Link to={`/projects/${project.slug}`} className="pjx-row">
      <span className="pjx-row-n mono">{pad(rank)}</span>
      <span className="pjx-row-copy">
        <span className="pjx-row-name">{project.name}</span>
        <span className="pjx-row-desc">{paragraphs(project.description)[0] ?? project.description}</span>
        <span className="pjx-stack mono">
          {project.technologies.slice(0, 5).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </span>
      </span>
      <span className="pjx-row-visual" aria-hidden="true">
        <Visual project={project} compact />
      </span>
    </Link>
  </li>
);

const ProjectIndex = ({ projects, loading }: { projects: SiteProject[]; loading: boolean }) => {
  useDocumentTitle("Projects · Deepak Singh Rajput");
  const [filter, setFilter] = useState<string | null>(null);
  const stack = useMemo(() => topStack(projects), [projects]);
  const ranked = projects.map((p, i) => ({ p, rank: i + 1 }));
  const shown = filter ? ranked.filter(({ p }) => p.technologies.includes(filter)) : ranked;
  const [first, ...rest] = shown;
  const spotlight = !filter && first ? first : null;
  const listed = spotlight ? rest : shown;
  const featured = listed.filter(({ rank }) => rank <= FEATURED_COUNT);
  const more = listed.filter(({ rank }) => rank > FEATURED_COUNT);

  return (
    <div className="pjx">
      <header className="pjx-stage">
        <div className="container pjx-stage-inner">
          <nav className="pj-crumb mono" aria-label="Breadcrumb">
            <Link to="/">~</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">projects</span>
          </nav>
          <div className="pjx-head">
            <h1 className="pjx-title">
              Systems I've <span className="serif">shipped</span>
            </h1>
            <p className="pjx-lead">
              Agents, retrieval and the apps around them, in the order I'd walk you through them. Each one opens with
              its write-up and the README from GitHub.
            </p>
          </div>

          {stack.length > 0 && (
            <div className="pjx-filter" role="group" aria-label="Filter by technology">
              <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)}>
                All <b className="mono">{projects.length}</b>
              </button>
              {stack.map((t) => (
                <button key={t} type="button" aria-pressed={filter === t} onClick={() => setFilter(filter === t ? null : t)}>
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="container pjx-body">
        {loading && !projects.length ? (
          <div className="skeleton pjx-skeleton" aria-busy="true" />
        ) : (
          <>
            {spotlight && <Spotlight project={spotlight.p} />}

            {featured.length > 0 && (
              <ol className="pjx-rows" aria-label={filter ? `Projects using ${filter}` : "Featured projects"}>
                {featured.map(({ p, rank }) => (
                  <Row key={p.id} project={p} rank={rank} />
                ))}
              </ol>
            )}

            {more.length > 0 && (
              <section className="pjx-more" aria-labelledby="pjx-more-title">
                <h2 id="pjx-more-title" className="pjx-more-title">
                  Also built
                </h2>
                <ol className="pjx-rows pjx-rows--small">
                  {more.map(({ p, rank }) => (
                    <Row key={p.id} project={p} rank={rank} />
                  ))}
                </ol>
              </section>
            )}

            {filter && shown.length === 0 && (
              <p className="pjx-empty">
                No project uses {filter} yet.{" "}
                <button type="button" className="link-u" onClick={() => setFilter(null)}>
                  Show all projects
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// ─── README tab ───────────────────────────────────────────────────────────────

const Readme = ({ repo }: { repo: RepoRef }) => {
  const id = `${repo.owner}/${repo.repo}`;
  const [state, setState] = useState<{ id: string; result: ReadmeResult | null }>({ id: "", result: null });
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let live = true;
    getReadme(repo).then((result) => live && setState({ id, result }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const result = state.id === id ? state.result : null;
  const github = `https://github.com/${id}`;

  // A copy button on every code block.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body || result?.status !== "ready") return;
    body.querySelectorAll("pre").forEach((pre) => {
      if (pre.parentElement?.classList.contains("md-code")) return;
      const wrap = document.createElement("div");
      wrap.className = "md-code";
      pre.replaceWith(wrap);
      wrap.append(pre);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "md-copy mono";
      btn.textContent = "Copy";
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(pre.innerText).then(() => {
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = "Copy"), 1500);
        });
      });
      wrap.append(btn);
    });
  }, [result]);

  // GitHub prefixes heading ids with "user-content-"; in-page links don't.
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest("a");
    const href = a?.getAttribute("href") ?? "";
    if (!href.startsWith("#") || href.length < 2) return;
    e.preventDefault();
    const name = decodeURIComponent(href.slice(1));
    const target = document.getElementById(`user-content-${name}`) ?? document.getElementById(name);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!result) {
    return (
      <div className="md-wrap" aria-busy="true">
        <div className="md-bar mono">Loading README from GitHub…</div>
        <div className="md md-loading">
          <div className="skeleton" style={{ height: 34, width: "45%" }} />
          <div className="skeleton" style={{ height: 14, width: "92%" }} />
          <div className="skeleton" style={{ height: 14, width: "80%" }} />
          <div className="skeleton" style={{ height: 120 }} />
        </div>
      </div>
    );
  }

  if (result.status !== "ready") {
    return (
      <div className="md-state">
        <p>
          {result.status === "missing" ? "This repository doesn't have a README yet." : result.message}
        </p>
        <a href={github} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
          <FontAwesomeIcon icon={faGithub} /> Open the repository <ArrowUpRight />
        </a>
      </div>
    );
  }

  return (
    <div className="md-wrap">
      <div className="md-bar mono">
        <span>
          <FontAwesomeIcon icon={faGithub} /> <b>{result.path}</b>
          <span className="md-bar-repo"> · {id}</span>
        </span>
        <a href={`${github}/blob/HEAD/${result.path}`} target="_blank" rel="noopener noreferrer" className="link-u">
          Open on GitHub <ArrowUpRight />
        </a>
      </div>
      {/* Sanitised with DOMPurify in lib/github.ts before it gets here. */}
      <div ref={bodyRef} className="md" onClick={onClick} dangerouslySetInnerHTML={{ __html: result.html }} />
    </div>
  );
};

// ─── Detail ───────────────────────────────────────────────────────────────────

type DetailProps = { project: SiteProject; n: number; prev?: SiteProject | undefined; next?: SiteProject | undefined };

const ProjectDetail = ({ project, n, prev, next }: DetailProps) => {
  useDocumentTitle(`${project.name} · Projects · Deepak Singh Rajput`);
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const repo = parseRepo(project.github_url);
  const meta = useRepoMeta(repo);
  const tab = repo && params.get("tab") === "readme" ? "readme" : "overview";
  const code = usable(project.github_url) ? project.github_url : null;
  const demo = usable(project.demo_url) ? project.demo_url : null;
  const start = (location.state as { shot?: number } | null)?.shot ?? 0;
  const text = paragraphs(project.description ?? "");

  const setTab = (t: "overview" | "readme") =>
    setParams(t === "readme" ? { tab: "readme" } : {}, { replace: true, preventScrollReset: true });

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!repo || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    const t = tab === "overview" ? "readme" : "overview";
    setTab(t);
    document.getElementById(`pjd-tab-${t}`)?.focus();
    e.preventDefault();
  };

  return (
    <article className="pjd">
      <nav className="pj-crumb mono" aria-label="Breadcrumb">
        <Link to="/">~</Link>
        <span aria-hidden="true">/</span>
        <Link to="/projects">projects</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{project.slug}</span>
      </nav>

      <header className="pjd-head">
        <div className="pjd-heading">
          <p className="pj-meta mono">
            <span className="pj-n">{pad(n)}</span>
            <span>{n <= FEATURED_COUNT ? "Featured project" : "Project"}</span>
            {project.technologies[0] && (
              <>
                <span className="pj-dot" aria-hidden="true" />
                <span>{project.technologies.slice(0, 3).join(" · ")}</span>
              </>
            )}
          </p>
          <h1 className="pj-title pjd-title">{project.name}</h1>
        </div>
        {(code || demo) && (
          <div className="pjd-actions">
            {code && (
              <a href={code} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                <FontAwesomeIcon icon={faGithub} /> View code
                {meta && (
                  <span className="pjd-stars mono" aria-label={`${meta.stars} stars`}>
                    ★ {compact(meta.stars)}
                  </span>
                )}
              </a>
            )}
            {demo && (
              <a href={demo} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                Live demo <ArrowUpRight />
              </a>
            )}
          </div>
        )}
      </header>

      {project.image_url.length > 0 ? (
        <ScreenshotCarousel key={project.slug} images={project.image_url} name={project.name} start={start} />
      ) : (
        <div className="pjd-diagram" style={toneOf(n)}>
          <StackDiagram name={project.name} technologies={project.technologies} />
        </div>
      )}

      <div className="pjd-tabs" role="tablist" aria-label="Project details" onKeyDown={onTabKey}>
        <button
          id="pjd-tab-overview"
          type="button"
          role="tab"
          className="pjd-tab"
          aria-selected={tab === "overview"}
          aria-controls="pjd-panel"
          tabIndex={tab === "overview" ? 0 : -1}
          onClick={() => setTab("overview")}
        >
          Overview
        </button>
        {repo && (
          <button
            id="pjd-tab-readme"
            type="button"
            role="tab"
            className="pjd-tab"
            aria-selected={tab === "readme"}
            aria-controls="pjd-panel"
            tabIndex={tab === "readme" ? 0 : -1}
            onClick={() => setTab("readme")}
          >
            <FontAwesomeIcon icon={faGithub} /> README
            <span className="pjd-tab-tag mono">GitHub</span>
          </button>
        )}
      </div>

      <div id="pjd-panel" role="tabpanel" aria-labelledby={`pjd-tab-${tab}`} className="pjd-panel">
        {tab === "readme" && repo ? (
          <Readme repo={repo} />
        ) : (
          <div className="pjd-overview">
            <div className="pjd-desc">
              {text.length ? text.map((p, i) => <p key={i}>{p}</p>) : <p>No write-up yet.</p>}
            </div>

            <aside className="pjd-facts" aria-label="At a glance">
              <h2 className="pjd-facts-title mono">At a glance</h2>
              <dl>
                {repo && (
                  <>
                    <dt>Repository</dt>
                    <dd>
                      <a href={code ?? "#"} target="_blank" rel="noopener noreferrer" className="link-u">
                        {repo.repo}
                      </a>
                    </dd>
                  </>
                )}
                {meta && (
                  <>
                    <dt>Stars</dt>
                    <dd>★ {compact(meta.stars)}</dd>
                    {meta.language && (
                      <>
                        <dt>Language</dt>
                        <dd>{meta.language}</dd>
                      </>
                    )}
                    {monthYear(meta.pushedAt) && (
                      <>
                        <dt>Last update</dt>
                        <dd>{monthYear(meta.pushedAt)}</dd>
                      </>
                    )}
                  </>
                )}
                {demo && (
                  <>
                    <dt>Live</dt>
                    <dd>
                      <a href={demo} target="_blank" rel="noopener noreferrer" className="link-u">
                        {new URL(demo).host.replace(/^www\./, "")}
                      </a>
                    </dd>
                  </>
                )}
                <dt>Screenshots</dt>
                <dd>{project.image_url.length || "None"}</dd>
              </dl>

              {project.technologies.length > 0 && (
                <>
                  <h2 className="pjd-facts-title mono">Stack</h2>
                  <div className="chips">
                    {project.technologies.map((t) => (
                      <span key={t} className="chip chip-accent">
                        {t}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {repo && (
                <button type="button" className="link-u arrow-link pjd-readme-link" onClick={() => setTab("readme")}>
                  Read the README <ArrowRight />
                </button>
              )}
            </aside>
          </div>
        )}
      </div>

      {(prev || next) && (
        <nav className="pjd-pager" aria-label="More projects">
          {prev ? (
            <Link to={`/projects/${prev.slug}`} className="pjd-pager-link">
              <span className="mono">← Previous</span>
              <b>{prev.name}</b>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/projects/${next.slug}`} className="pjd-pager-link pjd-pager-next">
              <span className="mono">Next →</span>
              <b>{next.name}</b>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
};

const NotFound = ({ slug }: { slug: string }) => {
  useDocumentTitle("Project not found · Deepak Singh Rajput");
  return (
    <div className="pj-missing">
      <p className="pj-meta mono">404 · /projects/{slug}</p>
      <h1 className="pj-title">
        No project <span className="serif">here</span>
      </h1>
      <p>It may have been renamed or taken down. The full list is on the left.</p>
      <Link to="/projects" className="btn btn-primary btn-sm">
        All projects <ArrowRight />
      </Link>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

/**
 * /projects lists every CMS project; /projects/:slug shows one: screenshots
 * (zoomable), the write-up and, when it links a GitHub repo, its README
 * (?tab=readme). The sidebar lists them all on both.
 */
const ProjectsPage = () => {
  const { slug } = useParams();
  const { allProjects, projectsLoading } = useSiteData();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const at = useMemo(() => (slug ? allProjects.findIndex((p) => p.slug === slug) : -1), [allProjects, slug]);
  const project = at >= 0 ? allProjects[at] : undefined;

  let main;
  if (!slug) main = <ProjectIndex projects={allProjects} loading={projectsLoading} />;
  else if (project) main = <ProjectDetail project={project} n={at + 1} prev={allProjects[at - 1]} next={allProjects[at + 1]} />;
  else if (projectsLoading) main = <div className="skeleton pj-loading" aria-busy="true" />;
  else main = <NotFound slug={slug} />;

  if (!slug) return main;

  return (
    <div className="pj container">
      <Sidebar projects={allProjects} loading={projectsLoading} active={project} />
      <div className="pj-main">{main}</div>
    </div>
  );
};

export default ProjectsPage;
