<div align="center">

<img src="assets/banner.png" alt="Deepak Singh Rajput — AI Engineer + Data Engineer" width="100%" />

<br/>

[![Live](https://img.shields.io/badge/🌐_Live-vyomairit.github.io-4cc9f0?style=for-the-badge&labelColor=0f172a)](https://vyomairit.github.io)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-vyomairit-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white&labelColor=0f172a)](https://www.linkedin.com/in/vyomairit/)
[![Medium](https://img.shields.io/badge/Medium-@vyomairit-white?style=for-the-badge&logo=medium&logoColor=black&labelColor=0f172a)](https://vyomairit.medium.com)
[![X](https://img.shields.io/badge/X-@vyomairit__-white?style=for-the-badge&logo=x&logoColor=white&labelColor=0f172a)](https://x.com/vyomairit_)

<br/>

> ### *Shipping RAG pipelines, agentic workflows, and cloud-native systems that solve real problems at scale.*

</div>

---

## 🧠 whoami

**Deepak Singh Rajput** — AI Engineer + Data Engineer, India (hybrid) · IST (UTC+5:30).

Four-plus years at [Impetus Technologies](https://www.impetus.com/) shipping **production Generative AI** — retrieval pipelines that stay accurate on real corpora and agentic LLM workflows that don't fall over on the third tool call. Cloud data platforms on BigQuery and Dataproc provide the foundation. **GCP Generative AI Leader certified.**

The parts I care about: grounding retrieval so it actually retrieves, keeping agent graphs debuggable, and the unglamorous cost/latency/reliability work that decides whether an LLM feature survives contact with production.

| Domain | Stack |
|---|---|
| 🤖 **GenAI** | LangChain · LangGraph · RAG pipelines · Agentic workflows · Function calling · Prompt engineering · Vector embeddings · LangSmith · MCP · Hugging Face · Ollama |
| 🧮 **Vector & Data** | FAISS · Chroma · Pinecone · PostgreSQL · MySQL · MongoDB · Redis |
| ☁️ **Cloud** | BigQuery · Dataproc · Cloud Composer · Cloud Run · GCS · Artifact Registry · Cloud Functions · Cloud Secrets · AWS |
| 🐍 **Languages** | Python (OOP · async) · TypeScript · SQL |
| ⚙️ **Frameworks** | FastAPI · Pydantic · REST · React |
| 🔧 **DevOps** | Terraform · Docker · Git · uv |

**Awards** — Excellence Award, Transformational Performance (Impetus, 2026) · iAppreciate Award (Impetus, 2026)

**Certifications** — GCP Generative AI Leader (Google Cloud, 2025) · HuggingFace AI Agents (2025) · GenAI Fundamentals (Databricks, 2024) · Associate Cloud Engineer (Google Cloud, 2023)

---

## 🏗️ This repo: the portfolio as a system

Most portfolios are a static page with the content hardcoded in JSX. This one is a **React front end over a real REST API**, with its own JWT-gated CMS — so updating a project or a certification is a form submission, not a commit and redeploy.

```mermaid
flowchart TB
    subgraph deploy["🚀 Deploy"]
        direction LR
        CI["GitHub Actions<br/>lint · typecheck · build"] -->|"on push to main"| PAGES["GitHub Pages"]
    end

    subgraph browser["🖥️ Browser — React 19 · Vite 8"]
        direction LR
        FALLBACK[("Bundled fallback<br/>content")] -.->|"cold start or API down"| UI["Public portfolio<br/>Hero · Work · Experience · Toolbox · About"]
        UI --> GHOST["👻 Peekaboo ghost<br/>AI menu · hero console"]
        GHOST -->|"4 suggested questions"| LOCAL["Site answers<br/>from site data"]
        GHOST <--> MEMORY[("Chat memory<br/>sessionStorage")]
        CMS["Private CMS<br/>JWT-gated · unlinked"]
    end

    subgraph services["☁️ Outside this repo"]
        direction LR
        API["REST API<br/>FastAPI · JWT auth"] --> STORE[("Content store")]
        API --> RESEND["Resend<br/>contact email"]
        MEDIUM["Medium"] -->|"posts"| API
        LLM["Chat endpoint<br/>retrieval + LLM"]
    end

    PAGES -.->|"serves"| browser
    UI -->|"axios · typed DTOs"| API
    CMS -->|"CRUD · Bearer token"| API
    GHOST -->|"question + last 6 turns"| LLM
```

> **Note** — the API and the chat endpoint are separate services and aren't in this repo. Without the API the front end falls back to bundled static content, and without the chat endpoint the ghost says it isn't connected yet, so `npm run dev` works standalone.

---

## 🛠️ Stack

<div align="center">

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_8-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-2D3748?style=flat-square&logo=react&logoColor=white)

</div>

- **Rendering**: React 19, Vite 8 (Rolldown), TypeScript 6, and client-side routing via React Router 7 (`/`, `/resume`, and the CMS routes).
- **Styling**: hand-written CSS on a small token system. Jet black and lavender-white themes, Royal Amethyst and Electric Cyan accents, Geist for text, Geist Mono for data and Instrument Serif for emphasis. Fonts are self-hosted through Fontsource, so the page makes no third-party font requests.
- **The ghost**: a floating assistant whose eyes follow the cursor (or your finger, on phones). Click it, or press `⌘K` / `Ctrl+K` / `/`, to open the AI menu:
  - **Ask**: the four suggested questions are answered directly from the site's own data (projects, experience, skills, certifications, availability), with no API call. Anything else goes to the LLM chat endpoint (see [Ghost chat API](#-ghost-chat-api)). While it answers, the ghost plays a "BOO!" animation. Answers render basic markdown (paragraphs, lists, bold, code, links).
  - **Memory**: one conversation, shown as a scrolling chat thread and shared by the menu and the hero console. It's kept in `sessionStorage`, so it survives closing the menu and reloading the page, and its recent turns go to the LLM as context. **Clear** starts over.
  - **Command palette**: the same list offers "Try asking" questions plus Go to, Actions and Elsewhere shortcuts, filtered as you type. Arrow keys move and Enter runs.
  - **Hero console**: the same conversation, in the hero.
- **Opening**: a once-per-session preloader. The ghost sits in an amethyst orb over a 24-chunk meter, then the screen collapses into the corner where the ghost lives.
- **Scroll motion**: scroll-linked animation driven by `data-fx*` attributes (`useScrollFx`). Projects ride a pinned horizontal track on wide screens. A custom scroll rail replaces the browser scrollbar. With reduced motion everything stays still.
- **Selected work**: "Systems I've shipped" shows the first four active projects from `/api/projects`, in the API's order. Each card uses the project's name, description, technologies, image, and GitHub and demo links. Projects without an image get a monogram cover. Any remaining projects are listed under "More projects".
- **Toolbox**: skills from `/api/technical-skills`, grouped by `skill_type`. A skill's optional `sub_tech` list shows on its chip, for example `Google Cloud │ BigQuery · Dataproc · Vertex AI +3`. Hover, focus or tap opens a card with the description and every sub-technology.
- **About**: the ghost logo as a portrait panel. Its eyes track the cursor, and clicking it opens the AI menu.
- **Brand & meta**: the ghost logo in `public/` (SVG favicon, PNG and Apple touch icons, maskable PWA icons, web manifest), a 1200×630 Open Graph card, and JSON-LD `Person` data.
- **State & data**: Zustand stores and module-cached resource hooks with in-flight request de-duplication. The axios client uses JWT interceptors. Every section has bundled fallback content for API cold starts.
- **Resume**: `/resume` renders the same CMS data as a printable page. Its print stylesheet produces a clean A4 PDF.
- **CI/CD**: on every push to `main`, GitHub Actions (Node 24) runs `npm ci`, ESLint 10 (with the React Compiler lint rules), `tsc --noEmit` and the build, then deploys to GitHub Pages. Requires Node 20.19+, 22.13+ or 24+ locally.

---

## 👻 Ghost chat API

The ghost doesn't hold any model in the browser. It posts each question, plus the last six answered turns, to the URL in `VITE_CHATBOT_API_URL`, and the backend does the retrieval and the LLM call. Only the four suggested questions skip the API; the site's data answers those.

```http
POST $VITE_CHATBOT_API_URL
Content-Type: application/json

{
  "message": "And is he open to relocating?",
  "history": [
    { "role": "user", "content": "Is he open to new roles?" },
    { "role": "assistant", "content": "Yes. Open to senior AI & data engineering roles. …" }
  ]
}
```

The reply can be JSON with the answer under any of `reply`, `answer`, `message`, `response`, `output` or `text`, or a plain-text body:

```json
{ "reply": "Yes, Deepak is open to senior AI and data engineering roles…" }
```

- **Timeout**: requests time out after 45 s.
- **One at a time**: while an answer loads, new questions wait. Closing the menu doesn't cancel it, and **Clear** does.
- **Errors**: a failed request, a non-2xx status or an empty reply shows a friendly error with **Try again** and a link to Contact.
- **Not configured**: if the variable isn't set, the ghost says its answering service isn't connected yet.
- **CORS**: the endpoint must allow requests from the site's origin.

---

## 🚀 Running it locally

```bash
git clone https://github.com/vyomairit/vyomairit.github.io.git
cd vyomairit.github.io
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Vite dev server, proxying `/api` and `/blog` to `localhost:8080` |
| `npm run build` | Production build to `dist/` |
| `npm run typecheck` | `tsc --noEmit` over the TypeScript layer |
| `npm run lint` | ESLint, including the React Hooks rules |
| `npm run preview` | Serve the production build locally |

Without a backend running, every section falls back to its bundled content — so the site is fully browsable out of the box.

<details>
<summary><b>Environment variables</b> (all optional — the app tolerates missing values; in CI they come from GitHub repo variables)</summary>

<br/>

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend origin | `/` (same-origin; dev proxies to `:8080`) |
| `VITE_API_TIMEOUT_MS` | Request timeout | `15000` |
| `VITE_CHATBOT_API_URL` | The ghost's LLM chat endpoint (see [Ghost chat API](#-ghost-chat-api)) | unset: the ghost says it isn't connected |
| `VITE_BASE` | Public base path override | `/` |

</details>

---

## 📁 Layout

```text
src/
├─ api/          typed axios client: DTOs, domain types, JWT interceptors
├─ content/      what the CMS doesn't model: headline profile facts
├─ sections/     home-page sections (Hero, Work, Experience, Toolbox, …)
├─ components/   nav, ghost + AI menu, ask console, Boo loader, preloader, skill cards, icons
├─ lib/          LLM ask client, site answers for suggested questions, skill grouping, style helpers
├─ hooks/        shared data hooks (module-cached), chat, eye tracking, scroll motion
├─ stores/       Zustand stores: theme, blog, assistant, chat (persisted per tab)
├─ constants/    static fallback content and social-icon mapping
├─ styles/       site and resume (screen + print) stylesheets
└─ pages/        /resume, plus the JWT-gated admin CMS routes
```

---

## 📝 License

[MIT](LICENSE) — use it as reference or inspiration, but please don't deploy it as-is with my name, photo, or personal content. Build your own story.

<div align="center">
<br/>

**Built with ☕ and too many `console.log`s**

[![vyomairit.github.io](https://img.shields.io/badge/vyomairit.github.io-0f172a?style=for-the-badge&logo=github&logoColor=4cc9f0)](https://vyomairit.github.io)

*If this was useful, a ⭐ goes a long way.*

</div>
