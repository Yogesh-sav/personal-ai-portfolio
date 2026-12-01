import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  MapPin,
  Code2,
  BrainCircuit,
  Database,
  Layers3,
  GitBranch,
  ExternalLink,
} from 'lucide-react';
import api from '../services/api';

const focusAreas = [
  {
    icon: BrainCircuit,
    title: 'Artificial Intelligence & Machine Learning',
    description:
      'Exploring machine learning models, predictive systems, recommendation engines, and practical AI applications.',
  },
  {
    icon: Code2,
    title: 'Software & Web Development',
    description:
      'Building full-stack applications with attention to functionality, maintainability, and user experience.',
  },
  {
    icon: Database,
    title: 'Data & MLOps',
    description:
      'Working with data pipelines, model experimentation, deployment workflows, and monitoring concepts.',
  },
];

const About = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profiles');
        setProfile(response.data?.data ?? null);
      } catch (err) {
        console.error('Failed to load profile:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="animate-pulse">
          <div className="h-4 w-28 rounded bg-gray-200" />
          <div className="mt-5 h-10 max-w-md rounded bg-gray-200" />
          <div className="mt-10 h-64 rounded-2xl bg-gray-100" />
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-24 text-center sm:px-8">
        <h1 className="text-3xl font-bold text-gray-900">
          About Me
        </h1>
        <p className="mt-4 text-gray-600">
          Profile information is currently unavailable. Please try again later.
        </p>
      </main>
    );
  }

  const name = profile.name || 'Yogesh Dhakal';
  const title = profile.title || 'AI/ML Developer';

  return (
    <main className="bg-white">
      {/* Page heading */}
      <section className="border-b border-gray-200 bg-gray-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-400">
              Get to Know Me
            </p>

            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              About Me<span className="text-blue-500">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-gray-400">
              A closer look at my background, interests, and the work
              I'm focused on building.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Profile and introduction */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start lg:gap-20 lg:py-24">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-sm"
        >
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 shadow-sm">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={name}
                className="aspect-[4/5] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-gray-100 to-blue-100">
                <span className="text-8xl font-bold text-blue-600">
                  {name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-5">
            <p className="font-semibold text-gray-900">{name}</p>
            <p className="mt-1 text-sm text-blue-600">{title}</p>

            {profile.location && (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                <MapPin size={15} />
                {profile.location}
              </div>
            )}

            <div className="mt-4 flex gap-3">
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <GitBranch size={19} />
                </a>
              )}

              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <ExternalLink size={19} />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Introduction
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            I'm {name}.
          </h2>

          <p className="mt-3 text-xl font-medium text-gray-500">
            {title}
          </p>

          {profile.introduction && (
            <p className="mt-7 text-base leading-8 text-gray-600">
              {profile.introduction}
            </p>
          )}

          {profile.about && (
            <div className="mt-6 whitespace-pre-line text-base leading-8 text-gray-600">
              {profile.about}
            </div>
          )}

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Explore My Projects
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50"
            >
              Get in Touch
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Focus areas */}
      <section className="border-y border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              What I Work On
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
              Areas of Interest
            </h2>

            <p className="mt-4 leading-8 text-gray-600">
              The technical areas I spend time learning, experimenting
              with, and applying through projects.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {focusAreas.map((area, index) => {
              const Icon = area.icon;

              return (
                <motion.article
                  key={area.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="rounded-2xl border border-gray-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={25} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-gray-900">
                    {area.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-600">
                    {area.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Next steps */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="rounded-2xl bg-gray-950 px-7 py-12 text-center text-white sm:px-12 sm:py-16">
          <Layers3 size={30} className="mx-auto text-blue-400" />

          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Interested in what I build?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-8 text-gray-400">
            Explore my projects and technical skills, or get in touch
            to discuss an opportunity or collaboration.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
            >
              View Projects
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/contact"
              className="rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-200 transition hover:bg-white/5"
            >
              Contact Me
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default About;
