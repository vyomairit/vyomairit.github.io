import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import SectionHead from "../components/SectionHead";
import { tone } from "../lib/style";
import "../styles/capabilities.css";

/*
 * "What I do" as one question followed end to end: from the warehouse rows
 * it starts in, through retrieval, an agent's tool calls and the governance
 * checks, to a cited answer, with the LangSmith trace underneath. The
 * question and its results are an illustration; the "where" lines are real
 * and must stay backed by the experience and projects in the CMS.
 */

type StageId = "data" | "retrieval" | "agents" | "governance" | "answer";

type Stage = {
  id: StageId;
  name: string;
  kicker: string;
  accent: string;
  org: string;
  detail: string;
};

const QUESTION = "Which merge requests touched the payments schema last week?";

const STAGES: Stage[] = [
  {
    id: "data",
    name: "Data",
    kicker: "finds the records",
    accent: "amber",
    org: "American Express",
    detail: "Hive on MapR rebuilt as BigQuery and PySpark on GCP.",
  },
  {
    id: "retrieval",
    name: "Retrieval",
    kicker: "picks the right files",
    accent: "teal",
    org: "Impetus",
    detail:
      "Enterprise RAG on Qdrant and FAISS, with hybrid search and reranking.",
  },
  {
    id: "agents",
    name: "Agents",
    kicker: "works it out with tools",
    accent: "indigo",
    org: "MergeGuard, Dynamic Agent",
    detail: "LangGraph agents with tools served over MCP.",
  },
  {
    id: "governance",
    name: "Governance",
    kicker: "checks the rules",
    accent: "rose",
    org: "American Express",
    detail: "A governed GenAI platform behind one LLM gateway.",
  },
  {
    id: "answer",
    name: "Answer",
    kicker: "replies with sources",
    accent: "ink",
    org: "PlaylistForge, this site",
    detail: "FastAPI and React, streamed to the screen.",
  },
];

// Share of the request's time each span takes in the trace strip.
const SPANS = [
  { label: "query", share: 14 },
  { label: "retrieve", share: 18 },
  { label: "agent · 2 tools", share: 30 },
  { label: "guard", share: 12 },
  { label: "generate", share: 26 },
];

/** What the question looks like at each stage. */
const Artifact = ({ id }: { id: StageId }): ReactNode => {
  switch (id) {
    case "data":
      return (
        <>
          <table className="q1-rows">
            <tbody>
              {[
                ["mr_4182", "schema"],
                ["mr_4179", "payments"],
                ["mr_4171", "ledger"],
                ["mr_4166", "docs"],
              ].map(([mr, area]) => (
                <tr key={mr}>
                  <td>{mr}</td>
                  <td>{area}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="q1-art-foot">BigQuery · PySpark · Composer</p>
        </>
      );
    case "retrieval":
      return (
        <>
          <ol className="q1-hits">
            {[
              ["schema.sql", "0.91"],
              ["ledger/README", "0.84"],
              ["changelog.md", "0.62"],
            ].map(([doc, score]) => (
              <li key={doc}>
                <span>{doc}</span>
                <b>{score}</b>
              </li>
            ))}
          </ol>
          <p className="q1-art-foot">hybrid search, then rerank</p>
        </>
      );
    case "agents":
      return (
        <pre className="q1-code">
          <span className="q1-kw">call</span> list_mrs({"\n"}
          {"  "}repo=<span className="q1-str">"payments"</span>,{"\n"}
          {"  "}since=<span className="q1-str">"7d"</span>){"\n"}
          <span className="q1-kw">call</span> diff(
          <span className="q1-str">"mr_4182"</span>){"\n"}
          <span className="q1-kw">check</span> schema_changed ✓
        </pre>
      );
    case "governance":
      return (
        <ul className="q1-checks">
          {[
            "through the LLM gateway",
            "manifest v3 policy",
            "no PII in the prompt",
            "reviewer sign-off",
          ].map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      );
    case "answer":
      return (
        <p className="q1-answer">
          Two did. <b>!4182</b> added a <code>refund_reason</code> column
          <sup>1</sup> and <b>!4179</b> changed its index<sup>2</sup>.
        </p>
      );
  }
};

const Capabilities = () => {
  const bandRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(false);

  // One run of the question along the track, the first time the band is on screen.
  useEffect(() => {
    const el = bandRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setRunning(true);
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="capabilities"
      className="section q1"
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
              Follow one question through the five systems I build, from the
              data warehouse to an answer that shows its sources.
            </p>
          }
        />

        <div ref={bandRef} className={`q1-band${running ? " is-running" : ""}`}>
          <div className="q1-ask">
            <span className="q1-ask-label mono">Example question</span>
            <p className="q1-bubble">{QUESTION}</p>
          </div>

          <div className="q1-track">
            <span className="q1-pulse" aria-hidden="true" />
            <ol className="q1-stages" aria-label="How the question is answered">
              {STAGES.map((s, i) => (
                <li
                  key={s.id}
                  className="q1-stage"
                  style={{ ...tone(s.accent), "--i": i } as CSSProperties}
                >
                  <h3 className="q1-name">{s.name}</h3>
                  <p className="q1-kicker">{s.kicker}</p>
                  <div className="q1-art mono">
                    <Artifact id={s.id} />
                  </div>
                  <p className="q1-where">
                    <span className="q1-where-label mono">
                      Where I built it
                    </span>
                    <b>{s.org}</b> {s.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="q1-trace">
            <span className="q1-trace-label mono">
              Every step traced in LangSmith
            </span>
            <div className="q1-spans mono" aria-hidden="true">
              {SPANS.map((s) => (
                <span key={s.label} style={{ flexGrow: s.share }}>
                  {s.label}
                </span>
              ))}
            </div>
          </div>
          <p className="q1-note">
            An illustration: the question and its results are examples.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Capabilities;
