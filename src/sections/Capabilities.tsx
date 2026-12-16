import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import SectionHead from "../components/SectionHead";
import { tone } from "../lib/style";
import "../styles/capabilities.css";

/*
 * "What I do" as one system map: the layers of a production AI system,
 * drawn bottom-up (raw data at the bottom, the product on top) with a
 * LangSmith trace rail down the side. The list on the left selects a layer;
 * the map lights that layer and flows its request path. Every claim here is
 * backed by the experience and projects in the CMS; keep it that way.
 */

type LayerId = "data" | "retrieval" | "agents" | "governance" | "trace" | "product";

type Layer = {
  id: LayerId;
  name: string;
  kicker: string;
  body: string;
  stack: string[];
  where: string;
  accent: string;
};

// In reading order: the way data travels up to the product.
const LAYERS: Layer[] = [
  {
    id: "data",
    name: "Data platform",
    kicker: "Where it starts",
    body: "Legacy Hive and Java batch jobs on MapR, rewritten as BigQuery SQL and PySpark on Dataproc, orchestrated by Cloud Composer and validated through to production.",
    stack: ["BigQuery", "Dataproc", "PySpark", "Cloud Composer"],
    where: "American Express, on-prem to GCP migration",
    accent: "amber",
  },
  {
    id: "retrieval",
    name: "Retrieval",
    kicker: "Finding the right passage",
    body: "HuggingFace embeddings on Qdrant or FAISS, hybrid search, reranking and semantic caching, with the sources attached to every answer.",
    stack: ["Qdrant", "FAISS", "Hybrid search", "Reranking"],
    where: "Impetus, enterprise RAG and multi-turn assistants",
    accent: "teal",
  },
  {
    id: "agents",
    name: "Agents",
    kicker: "Reasoning over tools",
    body: "LangGraph state machines and ReAct agents with typed tool contracts and bounded retries, with tools served to them over MCP.",
    stack: ["LangGraph", "LangChain", "ReAct", "FastMCP"],
    where: "MergeGuard and Dynamic Agent",
    accent: "indigo",
  },
  {
    id: "governance",
    name: "Governance",
    kicker: "Controlled and traceable",
    body: "Versioned manifests, Pub/Sub and Dataflow, and a stateless LLM gateway in front of every model call, with a human reviewer at the end of the line.",
    stack: ["LLM gateway", "Pub/Sub", "Dataflow", "Manifests"],
    where: "American Express, governed GenAI platform",
    accent: "rose",
  },
  {
    id: "trace",
    name: "Observability",
    kicker: "Every layer, traced",
    body: "LangSmith tracing for latency, token usage, retrieval quality and hallucination, so a bad answer leads straight to the step that caused it.",
    stack: ["LangSmith", "Latency", "Tokens", "Hallucination checks"],
    where: "Impetus, GenAI engineering practice",
    accent: "teal",
  },
  {
    id: "product",
    name: "Product",
    kicker: "What people use",
    body: "Async FastAPI services with Pydantic contracts and streamed responses, React and TypeScript on the front, PostgreSQL and Redis underneath.",
    stack: ["FastAPI", "Pydantic", "React", "TypeScript"],
    where: "PlaylistForge and this portfolio",
    accent: "indigo",
  },
];

// ─── The map ──────────────────────────────────────────────────────────────────

const CHAR = 7.5; // Geist Mono at 12.5px
const NODE_H = 30;
const BAND = { x: 16, w: 512, h: 74, gap: 10, top: 16 };

// Bands top to bottom: the product is drawn at the top, data at the bottom.
const BANDS: Exclude<LayerId, "trace">[] = ["product", "governance", "agents", "retrieval", "data"];
const bandY = (id: Exclude<LayerId, "trace">) => BAND.top + BANDS.indexOf(id) * (BAND.h + BAND.gap);
const cy = (id: Exclude<LayerId, "trace">) => bandY(id) + BAND.h / 2 + 6;

type MapNode = { id: string; label: string; layer: Exclude<LayerId, "trace">; x: number; legacy?: boolean; hub?: boolean };

const NODES: MapNode[] = [
  { id: "ui", label: "React UI", layer: "product", x: 200 },
  { id: "api", label: "FastAPI", layer: "product", x: 318, hub: true },
  { id: "stream", label: "Streaming", layer: "product", x: 440 },
  { id: "manifest", label: "Manifest v3", layer: "governance", x: 196 },
  { id: "gateway", label: "LLM gateway", layer: "governance", x: 318, hub: true },
  { id: "review", label: "Reviewer", layer: "governance", x: 446 },
  { id: "planner", label: "Planner", layer: "agents", x: 172 },
  { id: "graph", label: "LangGraph", layer: "agents", x: 270, hub: true },
  { id: "mcp", label: "MCP tools", layer: "agents", x: 376 },
  { id: "check", label: "Validator", layer: "agents", x: 470 },
  { id: "index", label: "Vector index", layer: "retrieval", x: 180 },
  { id: "hybrid", label: "Hybrid", layer: "retrieval", x: 284, hub: true },
  { id: "rerank", label: "Rerank", layer: "retrieval", x: 370 },
  { id: "cache", label: "Cache", layer: "retrieval", x: 456 },
  { id: "hive", label: "Hive / MapR", layer: "data", x: 176, legacy: true },
  { id: "spark", label: "PySpark", layer: "data", x: 284 },
  { id: "bq", label: "BigQuery", layer: "data", x: 384, hub: true },
  { id: "composer", label: "Composer", layer: "data", x: 476 },
];

const nodeW = (label: string) => Math.round(label.length * CHAR + 22);
const byId = (id: string) => NODES.find((n) => n.id === id)!;

/** A straight run inside a band, or a rising curve from one band to the next. */
const edgePath = (from: string, to: string) => {
  const a = byId(from);
  const b = byId(to);
  if (a.layer === b.layer) {
    const dir = b.x > a.x ? 1 : -1;
    const y = cy(a.layer);
    return `M ${a.x + (dir * nodeW(a.label)) / 2} ${y} L ${b.x - (dir * nodeW(b.label)) / 2} ${y}`;
  }
  const y1 = cy(a.layer) - NODE_H / 2;
  const y2 = cy(b.layer) + NODE_H / 2;
  const mid = (y1 + y2) / 2;
  return `M ${a.x} ${y1} C ${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${y2}`;
};

// Each edge belongs to the layer whose path it is part of.
const EDGES: { from: string; to: string; layer: Exclude<LayerId, "trace"> }[] = [
  { from: "hive", to: "spark", layer: "data" },
  { from: "spark", to: "bq", layer: "data" },
  { from: "composer", to: "bq", layer: "data" },
  { from: "bq", to: "index", layer: "retrieval" },
  { from: "index", to: "hybrid", layer: "retrieval" },
  { from: "hybrid", to: "rerank", layer: "retrieval" },
  { from: "rerank", to: "cache", layer: "retrieval" },
  { from: "hybrid", to: "graph", layer: "agents" },
  { from: "planner", to: "graph", layer: "agents" },
  { from: "graph", to: "mcp", layer: "agents" },
  { from: "mcp", to: "check", layer: "agents" },
  { from: "graph", to: "gateway", layer: "governance" },
  { from: "manifest", to: "gateway", layer: "governance" },
  { from: "gateway", to: "review", layer: "governance" },
  { from: "gateway", to: "api", layer: "product" },
  { from: "api", to: "ui", layer: "product" },
  { from: "api", to: "stream", layer: "product" },
];

const RAIL_X = 560;
const MAP_H = BAND.top + BANDS.length * (BAND.h + BAND.gap) + 6;

type MapProps = { active: LayerId; onPick: (id: LayerId) => void };

const SystemMap = ({ active, onPick }: MapProps) => (
  <svg
    className="sysmap"
    viewBox={`0 0 600 ${MAP_H}`}
    role="img"
    aria-label="System map: data platform, retrieval, agents, governance and product layers, traced end to end by LangSmith"
    data-active={active}
  >
    {BANDS.map((id, i) => (
      <g
        key={id}
        className={`sm-band${active === id ? " is-on" : ""}`}
        style={{ ...tone(LAYERS.find((l) => l.id === id)!.accent), ["--i" as string]: BANDS.length - 1 - i }}
        onClick={() => onPick(id)}
      >
        <rect x={BAND.x} y={bandY(id)} width={BAND.w} height={BAND.h} rx="14" />
        <text className="sm-band-label" x={BAND.x + 14} y={bandY(id) + 18}>
          {LAYERS.find((l) => l.id === id)!.name.toLowerCase()}
        </text>
      </g>
    ))}

    {/* The trace rail: LangSmith taps every layer. */}
    <g className={`sm-rail${active === "trace" ? " is-on" : ""}`} style={tone("teal")} onClick={() => onPick("trace")}>
      <rect x={RAIL_X - 22} y={BAND.top} width="44" height={MAP_H - BAND.top - 6} rx="14" />
      <text x={RAIL_X} y={MAP_H / 2} transform={`rotate(-90 ${RAIL_X} ${MAP_H / 2})`}>
        langsmith trace
      </text>
      {BANDS.map((id) => (
        <path key={id} className="sm-tap" d={`M ${BAND.x + BAND.w} ${cy(id)} L ${RAIL_X - 22} ${cy(id)}`} />
      ))}
    </g>

    {EDGES.map((e) => (
      <path
        key={`${e.from}-${e.to}`}
        className={`sm-edge${active === e.layer ? " is-on" : ""}`}
        style={tone(LAYERS.find((l) => l.id === e.layer)!.accent)}
        d={edgePath(e.from, e.to)}
      />
    ))}

    {NODES.map((n) => {
      const w = nodeW(n.label);
      return (
        <g
          key={n.id}
          className={`sm-node${active === n.layer ? " is-on" : ""}${n.hub ? " is-hub" : ""}${n.legacy ? " is-legacy" : ""}`}
          style={tone(LAYERS.find((l) => l.id === n.layer)!.accent)}
          onClick={() => onPick(n.layer)}
        >
          <rect x={n.x - w / 2} y={cy(n.layer) - NODE_H / 2} width={w} height={NODE_H} rx={NODE_H / 2} />
          <text x={n.x} y={cy(n.layer) + 4.5}>
            {n.label}
          </text>
        </g>
      );
    })}
  </svg>
);

// ─── Section ──────────────────────────────────────────────────────────────────

const Capabilities = () => {
  const [active, setActive] = useState<LayerId>("data");
  const [sweep, setSweep] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);

  // The one orchestrated moment: the first time the map comes into view, a
  // trace sweeps up from data to product.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setSweep(true);
        timer = window.setTimeout(() => setSweep(false), 2600);
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // ↑/↓ (and ←/→) move between layers, like any tab list.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const at = LAYERS.findIndex((l) => l.id === active);
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const next = LAYERS[(at + step + LAYERS.length) % LAYERS.length]!;
    setActive(next.id);
    tabsRef.current?.querySelector<HTMLButtonElement>(`#cap-tab-${next.id}`)?.focus();
  };

  const layer = LAYERS.find((l) => l.id === active)!;

  return (
    <section id="capabilities" className="section caps2" aria-labelledby="capabilities-title">
      <div className="container">
        <SectionHead
          index="01"
          label="What I do"
          id="capabilities-title"
          title={
            <>
              From raw data to AI you can <span className="serif">trust</span>
            </>
          }
          aside={
            <p>
              Every layer of a production AI system, from the warehouse to the screen. Pick one to see where I've built
              it.
            </p>
          }
        />

        <div className="caps2-grid">
          <div ref={tabsRef} className="caps2-layers" role="tablist" aria-orientation="vertical" aria-label="Layers" onKeyDown={onKey}>
            {LAYERS.map((l) => {
              const on = l.id === active;
              return (
                <div key={l.id} className={`caps2-layer${on ? " is-on" : ""}`} style={tone(l.accent)}>
                  <button
                    id={`cap-tab-${l.id}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="cap-panel"
                    tabIndex={on ? 0 : -1}
                    className="caps2-tab"
                    onClick={() => setActive(l.id)}
                    onMouseEnter={() => setActive(l.id)}
                  >
                    <span className="caps2-tab-name">{l.name}</span>
                    <span className="caps2-tab-kicker">{l.kicker}</span>
                  </button>
                  {on && (
                    <div id="cap-panel" role="tabpanel" aria-labelledby={`cap-tab-${l.id}`} className="caps2-detail">
                      <p>{l.body}</p>
                      <ul className="caps2-stack mono" aria-label="Stack">
                        {l.stack.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                      <p className="caps2-where">
                        <span className="caps2-where-label">Where</span> {l.where}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div ref={stageRef} className={`caps2-stage${sweep ? " is-sweeping" : ""}`} style={tone(layer.accent)}>
            <div className="caps2-stage-bar mono" aria-hidden="true">
              <span>system map</span>
              <span className="caps2-stage-now">{layer.name.toLowerCase()}</span>
            </div>
            <SystemMap active={active} onPick={setActive} />
            <p className="caps2-legend mono" aria-hidden="true">
              <span className="caps2-legend-flow">request path</span>
              <span className="caps2-legend-trace">traced by LangSmith</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Capabilities;
