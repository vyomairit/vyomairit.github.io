// Static fallback content for the data-driven portfolio sections.
//
// The backend is hosted on a platform that can cold-start ("go to sleep"),
// so the first request after an idle period may be slow to respond or fail
// outright. These fallbacks let Experience, Skills, Certifications and
// Recognitions render meaningful content immediately instead of collapsing
// into empty sections. As soon as the API responds with live data, each
// section swaps its fallback out for the real thing.
//
// Images point at bundled files in /public so a fallback never depends on a
// network round-trip of its own.
import { asset } from '../utils/asset';
import type {
  About,
  Certificate,
  Experience,
  Project,
  Recognition,
  TechnicalSkill,
} from '../api/api';

// ─── About ──────────────────────────────────────────────────────────────────
export const fallbackAbout: About = {
  photo: asset('dsr.webp'),
  headline: 'AI Engineer + Data Engineer · AWS & GCP',
  bio: [
    "I'm Deepak Singh Rajput — an AI engineer based in India, with 4+ years building production-grade Generative AI systems.",
    'At Impetus Technologies I ship RAG pipelines and agentic LLM workflows with LangChain and LangGraph. My data engineering background — cloud platforms on BigQuery and Dataproc, plus large-scale migrations to AWS and Google Cloud — gives those AI systems a reliable foundation. I work end to end — Python, FastAPI and TypeScript on the backend, React on the front.',
    "I'm GCP Generative AI Leader certified and always happy to talk about AI systems, RAG and agentic workflows, with data engineering and cloud architecture as the foundation.",
  ].join('\n\n'),
  location: 'India',
  highlights: [
    '4+ years shipping production AI & cloud systems',
    'GCP Generative AI Leader certified',
    'RAG · Agentic AI · LangChain · LangGraph',
    'AWS & Google Cloud · BigQuery · Dataproc',
  ],
};

// ─── Experience ────────────────────────────────────────────────────────────
export const fallbackExperiences: Experience[] = [
  {
    id: 'fallback-exp-amex',
    company: 'American Express',
    title: 'Engineer II',
    bannerImage: '',
    logo: '',
    date: 'Oct 2024 – Present',
    roleType: 'Contractor via Impetus',
    responsibilities: [
      'Led migration assessment and designed GCP target architectures for on-prem Hive/MapR workloads, rewriting legacy Hive and Java batch jobs into BigQuery SQL and PySpark pipelines on Dataproc.',
      'Collaborated with the team to build a governed GenAI platform using versioned manifests, Dataflow, Pub/Sub, and a stateless LLM Gateway for controlled, traceable batch investigations and reviewer support.',
      'Re-designed workflows to strengthen data integrity, address gaps in the original specifications, and lead end-to-end validation across multiple modules through pre-production and production releases.',
    ],
    recognition: [],
  },
  {
    id: 'fallback-exp-impetus',
    company: 'Impetus Technologies',
    title: 'Senior Software Engineer',
    bannerImage: '',
    logo: asset('images/impetus-sq.webp'),
    date: 'Jul 2022 – Present',
    roleType: 'Full-time',
    responsibilities: [
      'Built and delivered production-grade RAG and multi-turn AI assistant applications using LangChain, LangGraph, FastAPI, ReAct agents, document retrieval, SQL, and tool-calling capabilities.',
      'Designed enterprise retrieval pipelines using HuggingFace embeddings, Qdrant/FAISS, hybrid search, reranking, semantic caching, streaming responses, and secure asynchronous APIs.',
      'Established GenAI engineering best practices by implementing LangSmith observability for latency, token usage, retrieval quality, and hallucination monitoring, while mentoring engineers on vector databases and cloud-native AI development.',
    ],
    recognition: [
      'Promoted from Associate Software Engineer to Senior Software Engineer through consistent performance, technical leadership, and successful delivery of enterprise cloud modernization initiatives.',
      'Received the Excellence Award – Transformational Performance and iAppreciate Award in 2026 for outstanding contributions to GCP migration, implementation, validation, production support, and production-ready Generative AI solutions.',
    ],
  },
  {
    id: 'fallback-exp-rgpv',
    company: 'Rajiv Gandhi Proudyogiki Vishwavidyalaya',
    title: 'B.Tech, Computer Science & Engineering',
    bannerImage: '',
    logo: asset('images/rgpv-sq.webp'),
    date: '2018 – 2022',
    roleType: '',
    responsibilities: [
      'Bachelor of Technology in Computer Science & Engineering.',
      'Foundations in data structures, algorithms, databases and distributed systems.',
    ],
    recognition: [],
  },
];

// ─── Technical skills ──────────────────────────────────────────────────────
type FallbackSkill = {
  name: string;
  logo: string;
  skill_type: string;
};

const fallbackSkillSeed: FallbackSkill[] = [
  { name: 'Generative AI', logo: 'logos/generativeai.webp', skill_type: 'AI & Generative AI' },
  { name: 'LangChain', logo: 'logos/langchain.webp', skill_type: 'AI & Generative AI' },
  { name: 'LangGraph', logo: 'logos/langgraph.webp', skill_type: 'AI & Generative AI' },
  { name: 'Agentic AI', logo: 'logos/agenticai.webp', skill_type: 'AI & Generative AI' },
  { name: 'Hugging Face', logo: 'logos/huggingface.webp', skill_type: 'AI & Generative AI' },
  { name: 'Ollama', logo: 'logos/ollama.webp', skill_type: 'AI & Generative AI' },
  { name: 'LangSmith', logo: 'logos/langsmith.webp', skill_type: 'AI & Generative AI' },
  { name: 'MCP', logo: 'logos/mcp.webp', skill_type: 'AI & Generative AI' },

  { name: 'Google Cloud', logo: 'logos/gcp.webp', skill_type: 'Cloud' },
  { name: 'AWS', logo: 'logos/aws.webp', skill_type: 'Cloud' },

  { name: 'Python', logo: 'logos/python.webp', skill_type: 'Languages' },
  { name: 'TypeScript', logo: 'logos/typescript.webp', skill_type: 'Languages' },

  { name: 'FastAPI', logo: 'logos/fastapi.webp', skill_type: 'Frameworks' },
  { name: 'React', logo: 'logos/react.webp', skill_type: 'Frameworks' },
  { name: 'Pydantic', logo: 'logos/pydantic.webp', skill_type: 'Frameworks' },
  { name: 'REST APIs', logo: 'logos/restapis.webp', skill_type: 'Frameworks' },

  { name: 'PostgreSQL', logo: 'logos/postgresql.webp', skill_type: 'Databases' },
  { name: 'MySQL', logo: 'logos/mysql.webp', skill_type: 'Databases' },
  { name: 'MongoDB', logo: 'logos/mongodb.webp', skill_type: 'Databases' },
  { name: 'Redis', logo: 'logos/redis.webp', skill_type: 'Databases' },
  { name: 'FAISS', logo: 'logos/faiss.webp', skill_type: 'Databases' },
  { name: 'Chroma', logo: 'logos/chroma.webp', skill_type: 'Databases' },
  { name: 'Pinecone', logo: 'logos/pinecone.webp', skill_type: 'Databases' },

  { name: 'Docker', logo: 'logos/docker.webp', skill_type: 'DevOps & Tools' },
  { name: 'Terraform', logo: 'logos/terraform.webp', skill_type: 'DevOps & Tools' },
  { name: 'Git', logo: 'logos/git.webp', skill_type: 'DevOps & Tools' },
  { name: 'uv', logo: 'logos/uv.webp', skill_type: 'DevOps & Tools' },
];

export const fallbackSkills: TechnicalSkill[] = fallbackSkillSeed.map((skill, index) => ({
  id: `fallback-skill-${index}`,
  name: skill.name,
  image_url: asset(skill.logo),
  description: '',
  skill_type: skill.skill_type,
  active: true,
  sub_tech: [],
}));

// ─── Certificates ──────────────────────────────────────────────────────────
export const fallbackCertificates: Certificate[] = [
  {
    id: 'fallback-cert-databricks-genai',
    name: 'Academy Accreditation - Generative AI Fundamentals',
    organization: 'DataBricks Academy',
    image: asset('logos/generativeai.webp'),
    certificateImage: asset('logos/generativeai.webp'),
    issueDate: 'May 2026',
    expiryDate: '',
    credentialId: 'c1142559-144b-46e7-a026-898586ad19f5',
    credentialUrl: 'https://credentials.databricks.com/c1142559-144b-46e7-a026-898586ad19f5',
  },
  {
    id: 'fallback-cert-gcp-genai-leader',
    name: 'Generative AI Leader',
    organization: 'Google Cloud',
    image: asset('logos/gcp.webp'),
    certificateImage: asset('logos/gcp.webp'),
    issueDate: 'Aug 2025',
    expiryDate: 'Aug 2028',
    credentialId: '6566ccad19e748d581bc8a4e6fba07c6',
    credentialUrl: 'https://www.credly.com/badges/ecb7d730-808b-4df6-9930-feffa753377b/public_url',
  },
];

// ─── Recognitions ──────────────────────────────────────────────────────────
export const fallbackRecognitions: Recognition[] = [
  {
    id: 'fallback-recog-iappreciate-2026',
    year: '2026',
    category: 'Impetus Technologies',
    title: 'iAppreciate Award',
    description:
      'Recognised by peers and leadership for consistent, reliable work on an on-prem to GCP migration for American Express, from initial analysis through UAT, PPV and production support.',
    image: asset('images/impetus-sq.webp'),
    tags: ['GCP', 'American Express', 'Data Engineering'],
    link: '',
  },
  {
    id: 'fallback-recog-excellence',
    year: '2026',
    category: 'Impetus Technologies',
    title: 'The Excellence Award for Transformational Performance',
    description:
      'Recognised for transformational delivery migrating complex on-prem Hive/MapR batch workflows to GCP, rewriting jobs into optimised BigQuery SQL and PySpark pipelines and improving data integrity across large-scale datasets beyond the original spec.',
    image: asset('images/impetus-sq.webp'),
    tags: ['GCP', 'BigQuery', 'PySpark'],
    link: '',
  },
  {
    id: 'fallback-recog-iappreciate-2025',
    year: '2025',
    category: 'Impetus Technologies',
    title: 'iAppreciate Award',
    description:
      'Recognised by peers and leadership for contributions to the same on-prem to GCP migration.',
    image: asset('images/impetus-sq.webp'),
    tags: ['GCP', 'Data Engineering'],
    link: '',
  },
];

// ─── Projects ──────────────────────────────────────────────────────────────
// Only shown while the projects API is unreachable or empty. Keep the order
// and priorities in step with the database (1 shows first).
export const fallbackProjects: Project[] = [
  {
    id: 'fallback-project-mergeguard',
    name: "MergeGuard",
    description:
      "MergeGuard is an AI-powered pull request review agent that analyzes code changes for bugs, security vulnerabilities, performance issues, code quality, and best practices. It provides intelligent, context-aware feedback to help development teams review code faster, maintain high-quality standards, and merge with confidence.",
    github_url: 'https://github.com/vyomairit/MergeGuard',
    demo_url: 'https://github.com/vyomairit/MergeGuard',
    technologies: ['LangChain', 'LangGraph', 'Python', 'Pydantic', 'Github'],
    image_url: [],
    priority: 1,
    active: true,
  },
  {
    id: 'fallback-project-dynamic-agent',
    name: "Dynamic Agent",
    description:
      "ReAct agent that dynamically retrieves and reasons over knowledge sources, with tool routing exposed via a FastMCP server for clean agent-to-tool interop.\n\u2022 Handles multi-step reasoning and on-the-fly tool selection, keeping the knowledge layer decoupled and hot-swappable.",
    github_url: 'https://github.com/vyomairit/dynamic-knowledge-agent',
    demo_url: 'https://github.com/vyomairit/dynamic-knowledge-agent',
    technologies: ['Python', 'ReAct', 'FastMCP', 'LangGraph', 'LangChain'],
    image_url: [],
    priority: 2,
    active: true,
  },
  {
    id: 'fallback-project-transcriber',
    name: "Transcriber",
    description:
      "Turn any recording meetings, lectures, interviews into a transcript you can summarize and ask questions about. Transcribes with faster-whisper, then uses a local Llama 3.1/3.2 model for summaries and RAG-grounded Q&A. Runs fully offline, no API keys.",
    github_url: 'https://github.com/vyomairit/Transcriber',
    demo_url: 'https://github.com/vyomairit/Transcriber',
    technologies: ['Python', 'FastAPI', 'LangChain', 'ChromaDB', 'Pydantic'],
    image_url: [],
    priority: 3,
    active: true,
  },
  {
    id: 'fallback-project-portfolio',
    name: "Portfolio",
    description:
      "A place I actually enjoy building. Every section is an excuse to try something new with design and interaction, then ship it. It's where my projects live, my writing lands, and the occasional over-engineered hero animation earns its keep.",
    github_url: 'https://github.com/vyomairit/vyomairit.github.io',
    demo_url: 'https://vyomairit.github.io',
    technologies: ['LangChain', 'Python', 'FastAPI', 'Postgres', 'Redis', 'ReactJS', 'AI Agent'],
    image_url: [],
    priority: 4,
    active: true,
  },
  {
    id: 'fallback-project-playlistforge',
    name: "PlaylistForge",
    description:
      "Manage YouTube playlists from a single interface. Browse any public playlist, select videos, and add them to your own playlists \u2014 all without touching the YouTube UI.",
    github_url: 'https://github.com/vyomairit/PlaylistForge',
    demo_url: 'https://playlistforg.netlify.app/',
    technologies: ['FastAPI', 'ReactJS', 'Postgres', 'Redis', 'SQLAlchemy'],
    image_url: [],
    priority: 5,
    active: true,
  },
];
