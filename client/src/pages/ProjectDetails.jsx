import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
    ArrowRight,
  ArrowUpRight,
  Code2,
  ExternalLink,
  GitBranch,
  LoaderCircle,
  FolderKanban,
} from 'lucide-react';
import api from '../services/api';

const ProjectDetails = () => {
  const { slug } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      setError(false);
      setProject(null);

      try {
        const response = await api.get(
          `/projects/${encodeURIComponent(slug)}`
        );

        setProject(response.data?.data ?? null);
      } catch (err) {
        console.error('Failed to load project:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [slug]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-white">
        <div className="text-center">
          <LoaderCircle
            size={36}
            className="mx-auto animate-spin text-blue-600"
          />
          <p className="mt-4 text-sm text-gray-500">
            Loading project details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-white px-5">
        <div className="max-w-md text-center">
          <FolderKanban
            size={44}
            className="mx-auto text-gray-400"
          />

          <h1 className="mt-5 text-2xl font-bold text-gray-950">
            Project not found
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-500">
            This project may have been removed or is currently
            unavailable.
          </p>

          <Link
            to="/projects"
            className="mt-7 inline-flex items-center gap-2 rounded-lg !bg-blue-600 px-5 py-3 text-sm font-semibold !text-white transition hover:!bg-lightblue-700"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Project heading */}
      <section className="bg-gray-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            All Projects
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-10 max-w-4xl"
          >
            {project.category && (
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
                {project.category}
              </p>
            )}

            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {project.title}
              <span className="text-blue-500">.</span>
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-8 text-gray-400 sm:text-lg">
              {project.shortDescription}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  project.status === 'completed'
                    ? 'bg-green-500/15 text-green-300'
                    : 'bg-blue-500/15 text-blue-300'
                }`}
              >
                {project.status === 'completed'
                  ? 'Completed'
                  : 'In Progress'}
              </span>

              {project.featured && (
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                  Featured Project
                </span>
              )}
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                >
                  <GitBranch size={17} />
                  View Source Code
                  <ArrowUpRight size={15} />
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-5 py-3 text-sm font-semibold text-gray-200 transition hover:border-gray-500 hover:bg-white/5"
                >
                  Live Demo
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Project image */}
      <section className="mx-auto max-w-7xl px-5 pt-12 sm:px-8 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100"
        >
          {project.image ? (
            <img
              src={project.image}
              alt={project.title}
              className="max-h-[560px] w-full object-cover"
            />
          ) : (
            <div className="flex min-h-64 items-center justify-center bg-gradient-to-br from-gray-100 to-blue-100">
              <Code2 size={64} className="text-blue-400" />
            </div>
          )}
        </motion.div>
      </section>

      {/* Project information */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.5fr_0.7fr] lg:gap-20 lg:py-20">
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Project Overview
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950">
            About This Project
          </h2>

          <div className="mt-7 whitespace-pre-line text-base leading-8 text-gray-600">
            {project.description}
          </div>
        </motion.article>

        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="h-fit rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-7"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <Code2 size={22} />
            </div>

            <h2 className="text-lg font-bold text-gray-950">
              Technologies Used
            </h2>
          </div>

          {project.technologies?.length > 0 ? (
            <div className="mt-7 flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <span
                  key={technology}
                  className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700"
                >
                  {technology}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-gray-500">
              Technology information is not available.
            </p>
          )}

          <div className="mt-8 border-t border-gray-200 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Project Status
            </p>

            <p className="mt-2 text-sm font-semibold capitalize text-gray-800">
              {project.status.replace('-', ' ')}
            </p>
          </div>

          {project.category && (
            <div className="mt-5 border-t border-gray-200 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Category
              </p>

              <p className="mt-2 text-sm font-semibold text-gray-800">
                {project.category}
              </p>
            </div>
          )}
        </motion.aside>
      </section>

      {/* Navigation */}
      <section className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="text-xl font-bold text-gray-950">
              Explore more projects
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Take a look at other work in my portfolio.
            </p>
          </div>

          <Link
            to="/projects"
            className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:self-auto"
          >
            Browse All Projects
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ProjectDetails;