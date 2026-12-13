import { Link } from "react-router-dom";
import { ArrowRight } from "../components/Icons";
import { useSiteData } from "../hooks/useSiteData";

/**
 * Every CMS project after the featured four, as a compact list under them.
 * Each row leads to the project's page (/projects/:slug). Renders nothing when
 * there are no more (including while loading — the featured cards already hold
 * the space).
 */
const Projects = () => {
  const { moreProjects: projects } = useSiteData();
  if (projects.length === 0) return null;

  return (
    <div id="projects" className="container projects">
      <div className="projects-head" data-reveal>
        <h3 className="projects-title">More projects</h3>
        <Link to="/projects" className="link-u arrow-link mono projects-all">
          All projects <ArrowRight />
        </Link>
      </div>

      <ul className="project-list">
        {projects.map((p) => {
          const href = `/projects/${p.slug}`;
          return (
            <li key={p.id} className={`project${p.image_url.length ? "" : " project--plain"}`} data-reveal>
              {p.image_url[0] && (
                <Link to={href} className="project-thumb" tabIndex={-1} aria-hidden="true">
                  <img src={p.image_url[0]} alt="" loading="lazy" />
                  {p.image_url.length > 1 && (
                    <span className="project-thumb-more mono">+{p.image_url.length - 1}</span>
                  )}
                </Link>
              )}
              <div className="project-body">
                <h4>
                  <Link to={href} className="project-title-btn">
                    {p.name}
                  </Link>
                </h4>
                <p>{p.description}</p>
                <div className="chips">
                  {p.technologies.slice(0, 6).map((t) => (
                    <span key={t} className="chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="project-links">
                <Link to={href} className="btn btn-ghost btn-sm" aria-label={`Details: ${p.name}`}>
                  Details <ArrowRight />
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Projects;
