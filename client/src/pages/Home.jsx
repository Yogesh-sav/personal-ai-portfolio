import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Code2,
  Layers3,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';

const Home = () => {
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [projectsError, setProjectsError] = useState(false);
  const [skillsError, setSkillsError] = useState(false);

  useEffect(() => {
    const fetchHomeData = async () => {
      const results = await Promise.allSettled([
        api.get('/profiles'),
        api.get('/projects'),
        api.get('/skills'),
      ]);

      if (results[0].status === 'fulfilled') {
        setProfile(results[0].value.data?.data ?? null);
      } else {
        setProfileError(true);
      }

      if (results[1].status === 'fulfilled') {
        setProjects(results[1].value.data?.data ?? []);
      } else {
        setProjectsError(true);
      }

      if (results[2].status === 'fulfilled') {
        setSkills(results[2].value.data?.data ?? []);
      } else {
        setSkillsError(true);
      }

      setLoading(false);
    };

    fetchHomeData();
  }, []);

  const featuredProjects = projects
    .filter((project) => project.featured)
    .slice(0, 3);

  const displayedProjects =
    featuredProjects.length > 0
      ? featuredProjects
      : projects.slice(0, 3);

  const displayedSkills = skills.slice(0, 10);

  const name = profile?.name || 'Yogesh Dhakal';
  const title = profile?.title || 'AI/ML Developer';
  const introduction =
    profile?.introduction ||
    'I build practical software solutions through machine learning, web development, and intelligent systems.';

  const resumeDownloadUrl = profile?.resumeUrl
    ? `${profile.resumeUrl}${profile.resumeUrl.includes('?') ? '&' : '?'}download`
    : '';

  return (
    <div className="overflow-hidden bg-white">
      {/* Hero */}
      <section className="relative isolate bg-gray-950 text-white">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.3fr_0.7fr] lg:gap-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-300">
              <Sparkles size={15} />
              AI, Machine Learning & Software Development
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Hello, I'm
            </p>

            <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
              {name}
              <span className="text-blue-500">.</span>
            </h1>

            <h2 className="mt-5 text-2xl font-semibold text-gray-300 sm:text-3xl">
              {title}
            </h2>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
              {introduction}
            </p>

            {profile?.location && (
              <div className="mt-5 flex items-center gap-2 text-sm text-gray-400">
                <MapPin size={16} className="text-blue-400" />
                {profile.location}
              </div>
            )}

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                View Projects
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-6 py-3.5 text-sm font-semibold text-gray-200 transition hover:border-gray-500 hover:bg-white/5"
              >
                Contact Me
                <Mail size={17} />
              </Link>
            </div>

            {profile?.resumeUrl && (
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
                >
                  View Resume
                  <ExternalLink size={15} />
                </a>

                <a
                  href={resumeDownloadUrl}
                  className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
                >
                  Download Resume
                  <Download size={15} />
                </a>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mx-auto w-full max-w-sm"
          >
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl border border-blue-500/20" />

              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gray-700 bg-gray-900 shadow-2xl">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={name}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-gray-800 to-blue-950">
                    <span className="text-8xl font-bold text-blue-400">
                      {name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        </div>
      </section>

      {/* About preview */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              Introduction
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
              Turning ideas into practical solutions.
            </h2>

            <p className="mt-6 max-w-xl whitespace-pre-line text-base leading-8 text-gray-600">
              {profile?.about || introduction}
            </p>

            <Link
              to="/about"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700"
            >
              More About Me
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-7">
              <Code2 size={27} className="text-blue-600" />
              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                Software Development
              </h3>
              <p className="mt-2 text-sm leading-7 text-gray-600">
                Developing web applications and software solutions with
                practical functionality.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-7 sm:mt-10">
              <Layers3 size={27} className="text-blue-600" />
              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                Machine Learning
              </h3>
              <p className="mt-2 text-sm leading-7 text-gray-600">
                Exploring data-driven systems, predictive models, and
                intelligent applications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
                Selected Work
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
                Featured Projects
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-gray-600">
                A selection of projects exploring software development,
                machine learning, and practical applications.
              </p>
            </div>

            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700"
            >
              View All Projects
              <ArrowRight size={17} />
            </Link>
          </div>

          {loading ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl border border-gray-200 bg-white"
                />
              ))}
            </div>
          ) : projectsError ? (
            <p className="mt-10 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Projects could not be loaded. Please try again later.
            </p>
          ) : displayedProjects.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedProjects.map((project) => (
                <article
                  key={project._id}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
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
                          <Code2 size={42} className="text-blue-400" />
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      {project.category && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                          {project.category}
                        </p>
                      )}

                      <h3 className="mt-2 text-xl font-bold text-gray-900 transition group-hover:text-blue-600">
                        {project.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                        {project.shortDescription}
                      </p>

                      {project.technologies?.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {project.technologies.slice(0, 4).map((technology) => (
                            <span
                              key={technology}
                              className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-600">
                        View Project
                        <ArrowRight
                          size={16}
                          className="transition group-hover:translate-x-1"
                        />
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
              <Code2 size={32} className="mx-auto text-gray-400" />
              <h3 className="mt-4 font-semibold text-gray-900">
                Projects coming soon
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Projects will appear here once they are published.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Skills preview */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Technical Toolkit
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Skills & Technologies
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
            Technologies and tools I use to build, experiment, and solve
            technical problems.
          </p>
        </div>

        {loading ? (
          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-11 w-28 animate-pulse rounded-lg bg-gray-100"
              />
            ))}
          </div>
        ) : skillsError ? (
          <p className="mt-10 text-center text-sm text-red-600">
            Skills could not be loaded.
          </p>
        ) : displayedSkills.length > 0 ? (
          <div className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3">
            {displayedSkills.map((skill) => (
              <div
                key={skill._id}
                className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600"
                title={`${skill.category} - ${skill.proficiency}`}
              >
                {skill.name}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-center text-sm text-gray-500">
            Skills will appear here once they are added.
          </p>
        )}

        <div className="mt-9 text-center">
          <Link
            to="/skills"
            className="inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Explore All Skills
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-gray-950 px-5 py-20 text-white sm:px-8 lg:py-24">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
            What's Next?
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Have a project in mind?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-400">
            I'm interested in opportunities to build useful software,
            work on AI-driven applications, and collaborate on meaningful
            technical projects.
          </p>

          <Link
            to="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-500"
          >
            Let's Talk
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
