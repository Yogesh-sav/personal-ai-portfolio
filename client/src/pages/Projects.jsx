import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Search,
  FolderKanban,
  ExternalLink,
  GitBranch,
  LoaderCircle,
  X,
} from 'lucide-react';
import api from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/projects');
        setProjects(response.data?.data ?? []);
      } catch (err) {
        console.error('Failed to load projects:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = projects
      .map((project) => project.category?.trim())
      .filter(Boolean);

    return ['All', ...new Set(uniqueCategories)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'All' ||
        project.category?.trim() === activeCategory;

      const searchableContent = [
        project.title,
        project.shortDescription,
        project.description,
        project.category,
        ...(project.technologies || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return matchesCategory && searchableContent.includes(query);
    });
  }, [projects, search, activeCategory]);

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('All');
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Page heading */}
      <section className="border-b border-gray-200 bg-gray-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
              My Work
            </p>

            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Projects<span className="text-blue-500">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-gray-400">
              A collection of software, machine learning, and
              data-driven projects I've worked on, including the
              technologies and ideas behind them.
            </p>

            {!loading && !error && (
              <p className="mt-6 text-sm text-gray-400">
                {projects.length} published{' '}
                {projects.length === 1 ? 'project' : 'projects'}
              </p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Project listing */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        {/* Search and filters */}
        <div className="mb-10 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-950">
                Explore My Work
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Search and filter projects by category or technology.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search projects or technologies..."
                aria-label="Search projects"
                className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {!loading && !error && categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    activeCategory === category
                      ? 'bg-gray-950 text-white'
                      : 'border border-gray-200 bg-white text-gray-600 hover:border-gray-400 hover:text-gray-950'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle
              size={32}
              className="animate-spin text-blue-600"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center">
            <h3 className="text-lg font-semibold text-red-900">
              Unable to load projects
            </h3>
            <p className="mt-2 text-sm text-red-700">
              Something went wrong while retrieving project information.
              Please refresh the page and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              Retry
            </button>
          </div>
        )}

        {/* Project cards */}
        {!loading && !error && filteredProjects.length > 0 && (
          <>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Showing {filteredProjects.length}{' '}
                {filteredProjects.length === 1 ? 'project' : 'projects'}
              </p>

              {(search || activeCategory !== 'All') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  <X size={15} />
                  Clear filters
                </button>
              )}
            </div>

            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => (
                <motion.article
                  key={project._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >
                  <Link
                    to={`/projects/${project.slug}`}
                    className="block"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-100 to-blue-100">
                          <Code2
                            size={48}
                            className="text-blue-400"
                          />
                        </div>
                      )}

                      <div className="absolute right-4 top-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            project.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {project.status === 'completed'
                            ? 'Completed'
                            : 'In Progress'}
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    {project.category && (
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                        {project.category}
                      </p>
                    )}

                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="mt-2 text-xl font-bold text-gray-950 transition group-hover:text-blue-600">
                        {project.title}
                      </h3>
                    </Link>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                      {project.shortDescription}
                    </p>

                    {project.technologies?.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.technologies.slice(0, 5).map((technology) => (
                          <span
                            key={technology}
                            className="rounded-md bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600"
                          >
                            {technology}
                          </span>
                        ))}

                        {project.technologies.length > 5 && (
                          <span className="px-1 py-1.5 text-xs text-gray-400">
                            +{project.technologies.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto flex items-center gap-4 border-t border-gray-100 pt-5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-700"
                      >
                        View Details
                        <ArrowRight
                          size={16}
                          className="transition group-hover:translate-x-1"
                        />
                      </Link>

                      <div className="ml-auto flex items-center gap-3">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            onClick={(event) => event.stopPropagation()}
                            className="text-gray-400 transition hover:text-gray-900"
                          >
                            <GitBranch size={18} />
                          </a>
                        )}

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} live demo`}
                            onClick={(event) => event.stopPropagation()}
                            className="text-gray-400 transition hover:text-blue-600"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}

        {/* Empty states */}
        {!loading && !error && filteredProjects.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
            <FolderKanban
              size={40}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-5 text-lg font-semibold text-gray-900">
              {projects.length === 0
                ? 'No projects published yet'
                : 'No matching projects'}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {projects.length === 0
                ? 'Projects will appear here once they are published.'
                : 'Try another search term or select a different category.'}
            </p>

            {projects.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Contact CTA */}
      <section className="bg-gray-950 px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            Let's Connect
          </p>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Have an idea worth building?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-8 text-gray-400">
            I'm open to discussing software development, AI projects,
            and opportunities to collaborate.
          </p>

          <Link
            to="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
          >
            Get in Touch
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Projects;