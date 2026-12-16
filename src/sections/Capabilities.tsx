import type { ReactNode } from "react";
import SectionHead from "../components/SectionHead";
import { delay, tone } from "../lib/style";
import "../styles/capabilities.css";

/*
 * "What I do": seven capability cards in a bento grid, each with a small
 * visual that shows the idea rather than a number. Everything here is backed
 * by the experience and projects in the CMS; keep it that way when editing.
 */

/** Agents around a LangGraph orchestrator, with dashed edges that flow. */
const AgentGraph = () => {
  const nodes = [
    { label: "planner", x: 96, y: 44 },
    { label: "retriever", x: 96, y: 176 },
    { label: "mcp tools", x: 424, y: 44 },
    { label: "validator", x: 424, y: 176 },
  ];
  const hub = { x: 260, y: 110 };
  return (
    <svg
      className="cap-graph"
      viewBox="0 0 520 220"
      role="img"
      aria-label="Planner, retriever, MCP tools and validator agents around a LangGraph orchestrator"
    >
      {nodes.map((n) => (
        <path
          key={`e-${n.label}`}
          className="cap-edge"
          d={`M ${n.x + (n.x < hub.x ? 62 : -62)} ${n.y} C ${hub.x + (n.x < hub.x ? -60 : 60)} ${n.y}, ${hub.x + (n.x < hub.x ? -60 : 60)} ${hub.y}, ${hub.x + (n.x < hub.x ? -76 : 76)} ${hub.y}`}
        />
      ))}
      {nodes.map((n) => (
        <g key={n.label} className="cap-node">
          <rect x={n.x - 62} y={n.y - 19} width="124" height="38" rx="19" />
          <text x={n.x} y={n.y + 5}>
            {n.label}
          </text>
        </g>
      ))}
      <g className="cap-node cap-hub">
        <rect x={hub.x - 76} y={hub.y - 22} width="152" height="44" rx="22" />
        <text x={hub.x} y={hub.y + 5}>
          langgraph
        </text>
      </g>
    </svg>
  );
};

/** The retrieval path, one stage lighting up after another. */
const RagSteps = () => {
  const steps = [
    "query",
    "hybrid search · bm25 + dense",
    "rerank",
    "semantic cache",
    "grounded answer + sources",
  ];
  return (
    <ol className="cap-steps mono" aria-label="Retrieval pipeline">
      {steps.map((s, i) => (
        <li key={s} style={delay(i)}>
          {s}
        </li>
      ))}
    </ol>
  );
};

/** A legacy batch job and the BigQuery job that replaces it. */
const Migration = () => (
  <pre
    className="cap-code mono"
    aria-label="A Hive batch job rewritten as BigQuery SQL"
  >
    <span className="c">-- before · hive on mapr</span>
    {"\n"}
    <span className="k">INSERT OVERWRITE TABLE</span> sales{"\n"}
    <span className="arrow">↓</span>
    {"\n"}
    <span className="c">-- after · bigquery</span>
    {"\n"}
    <span className="k">MERGE</span> mart.sales <span className="k">T</span>
    {"\n"}
    <span className="k">USING</span> staging.sales <span className="k">S</span>{" "}
    …
  </pre>
);

/** How a governed batch investigation moves through the platform. */
const GovernedFlow = () => {
  const stops = [
    "manifest v3",
    "pub/sub",
    "dataflow",
    "llm gateway",
    "human reviewer",
  ];
  return (
    <ul
      className="cap-flow mono"
      aria-label="Versioned manifest to Pub/Sub, Dataflow, the LLM gateway, then a human reviewer"
    >
      {stops.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
};

/** A trace waterfall: the view that makes a bad step findable. */
const Trace = () => {
  const spans = [
    { name: "route", at: 0, w: 8 },
    { name: "retrieve", at: 8, w: 22 },
    { name: "rerank", at: 30, w: 12 },
    { name: "llm.generate", at: 42, w: 46 },
    { name: "check", at: 88, w: 12 },
  ];
  return (
    <div
      className="cap-trace"
      role="img"
      aria-label="A trace waterfall: route, retrieve, rerank, generate, check"
    >
      {spans.map((s, i) => (
        <div key={s.name} className="cap-span">
          <span className="mono">{s.name}</span>
          <span className="cap-span-track">
            <i
              style={{ marginLeft: `${s.at}%`, width: `${s.w}%`, ...delay(i) }}
            />
          </span>
        </div>
      ))}
    </div>
  );
};

/** A FastMCP tool, the shape Dynamic Agent exposes its knowledge through. */
const McpTool = () => (
  <pre
    className="cap-code mono"
    aria-label="A tool exposed to agents through a FastMCP server"
  >
    <span className="c"># tools any agent can call</span>
    {"\n"}
    <span className="d">@mcp.tool()</span>
    {"\n"}
    <span className="k">def</span> <span className="f">search_knowledge</span>
    (query: <span className="t">str</span>){"\n"}
    {"    "}-&gt; <span className="t">list</span>[
    <span className="t">Passage</span>]:{"\n"}
    {"    "}
    <span className="k">return</span> index.hybrid(query, k=
    <span className="n">8</span>)
  </pre>
);

/** The three layers of a product, front to back. */
const StackLayers = () => {
  const layers = [
    { role: "front end", tech: "React · TypeScript" },
    { role: "api", tech: "FastAPI · Pydantic" },
    { role: "data", tech: "PostgreSQL · Redis" },
  ];
  return (
    <ul
      className="cap-layers mono"
      aria-label="React and TypeScript on FastAPI and Pydantic, on PostgreSQL and Redis"
    >
      {layers.map((l) => (
        <li key={l.role}>
          <span>{l.role}</span>
          <b>{l.tech}</b>
        </li>
      ))}
    </ul>
  );
};

type Cap = {
  title: string;
  body: string;
  chips?: string[];
  visual?: ReactNode;
  size: "wide" | "base";
  accent: string;
  layout?: "split";
};

const CAPS: Cap[] = [
  {
    title: "Agentic & multi-agent systems",
    body: "Agents built as explicit LangGraph state machines: typed tool contracts, bounded retries and ReAct loops that pick tools on the fly, so they still behave on the third tool call.",
    chips: ["LangGraph", "LangChain", "ReAct", "MCP"],
    visual: <AgentGraph />,
    size: "wide",
    accent: "teal",
  },
  {
    title: "Retrieval that retrieves",
    body: "Enterprise RAG with HuggingFace embeddings on Qdrant or FAISS, hybrid search, reranking and semantic caching, streamed back with the sources attached.",
    visual: <RagSteps />,
    size: "base",
    accent: "indigo",
  },
  {
    title: "Cloud data platforms",
    body: "Legacy Hive and Java batch jobs on MapR, rewritten as BigQuery SQL and PySpark on Dataproc, orchestrated by Cloud Composer and validated through to production.",
    visual: <Migration />,
    size: "base",
    accent: "amber",
  },
  {
    title: "Governed GenAI platforms",
    body: "Batch investigations that stay controlled and traceable: versioned manifests, Pub/Sub and Dataflow, and a stateless LLM gateway in front of every model call.",
    visual: <GovernedFlow />,
    size: "base",
    accent: "rose",
  },
  {
    title: "LLM observability",
    body: "LangSmith tracing for latency, token usage, retrieval quality and hallucination, so a bad answer can be traced to the step that caused it.",
    visual: <Trace />,
    size: "base",
    accent: "teal",
  },
  {
    title: "Full-stack AI products",
    body: "Async FastAPI services with typed Pydantic contracts, React and TypeScript on the front, and PostgreSQL and Redis underneath.",
    visual: <StackLayers />,
    size: "base",
    accent: "indigo",
  },
  {
    title: "Tools for agents, help for teams",
    body: "I expose tools to agents through MCP servers, as in Dynamic Agent's FastMCP layer, and build with AI coding agents every day. At Impetus I also mentor engineers on vector databases and cloud-native AI.",
    chips: ["FastMCP", "Claude Code", "Mentoring"],
    visual: <McpTool />,
    size: "wide",
    accent: "amber",
    layout: "split",
  },
];

const Capabilities = () => (
  <section
    id="capabilities"
    className="section"
    aria-labelledby="capabilities-title"
  >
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
            The whole path: the data platform underneath, retrieval and agents
            on top, and the observability that keeps them honest in production.
          </p>
        }
      />

      <ul className="caps">
        {CAPS.map((c, i) => (
          <li
            key={c.title}
            className={`cap cap--${c.size}${c.layout ? ` cap--${c.layout}` : ""}`}
            style={{ ...tone(c.accent), ...delay(i % 3) }}
            data-reveal
          >
            {c.visual && <div className="cap-visual">{c.visual}</div>}
            <div className="cap-copy">
              <h3 className="cap-title">{c.title}</h3>
              <p className="cap-body">{c.body}</p>
              {c.chips && (
                <div className="chips cap-chips">
                  {c.chips.map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Capabilities;
