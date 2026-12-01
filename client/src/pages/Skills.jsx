
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Database,
  BrainCircuit,
  Layers3,
  Wrench,
  Server,
  Monitor,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';

const categories = [
  { value: 'programming', label: 'Programming', icon: Code2 },
  { value: 'frontend', label: 'Frontend Development', icon: Monitor },
  { value: 'backend', label: 'Backend Development', icon: Server },
  { value: 'database', label: 'Databases', icon: Database },
  { value: 'machine-learning', label: 'Machine Learning & AI', icon: BrainCircuit },
  { value: 'devops', label: 'DevOps & MLOps', icon: Layers3 },
  { value: 'tools', label: 'Tools & Platforms', icon: Wrench },
  { value: 'other', label: 'Other Skills', icon: Code2 },
];

const proficiencyStyles = {
  beginner: 'bg-blue-50 text-blue-700 border-blue-100',
  intermediate: 'bg-amber-50 text-amber-700 border-amber-100',
  advanced: 'bg-green-50 text-green-700 border-green-100',
};

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSkills = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/skills');
      setSkills(response.data?.data ?? []);
    } catch (err) {
      console.error('Failed to load skills:', err);
      setError(
        err.response?.data?.message || 'Unable to load skills right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const groupedSkills = useMemo(() => {
    return categories
      .map((category) => ({
        ...category,
        skills: skills.filter(
          (skill) => skill.category === category.value
        ),
      }))
      .filter((category) => category.skills.length > 0);
  }, [skills]);

  const stats = useMemo(() => ({
    total: skills.length,
    categories: groupedSkills.length,
  }), [skills, groupedSkills]);

  return (
    <main className="min-h-screen bg-white">
      {/* Page heading */}
      <section className="bg-gray-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Technical Expertise
            </p>

            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Skills & Technologies<span className="text-blue-500">.</span>
            </h1>

            <p className="mt-6 text-base leading-8 text-gray-400 sm:text-lg">
              Technologies, tools, and technical areas I work with
              across software development, artificial intelligence,
              machine learning, and data engineering.
            </p>

            {!loading && !error && (
              <div className="mt-9 flex flex-wrap gap-8">
                <div>
                  <p className="text-3xl font-bold">{stats.total}</p>
                  <p className="mt-1 text-sm text-gray-400">Skills</p>
                </div>

                <div>
                  <p className="text-3xl font-bold">{stats.categories}</p>
                  <p className="mt-1 text-sm text-gray-400">Categories</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Skills content */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-gray-500">
            <LoaderCircle size={34} className="animate-spin text-blue-600" />
            <p className="mt-4 text-sm">Loading skills...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <p className="font-medium text-red-700">{error}</p>

            <button
              type="button"
              onClick={fetchSkills}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : skills.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
            <Code2 size={40} className="mx-auto text-gray-400" />

            <h2 className="mt-5 text-xl font-semibold text-gray-900">
              Skills coming soon
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Technical skills will appear here once they have been added.
            </p>
          </div>
        ) : (
          <div className="space-y-14">
            {groupedSkills.map((category, index) => {
              const CategoryIcon = category.icon;

              return (
                <motion.section
                  key={category.value}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <div className="mb-7 flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <CategoryIcon size={23} />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-gray-950 sm:text-2xl">
                        {category.label}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {category.skills.length}{' '}
                        {category.skills.length === 1 ? 'skill' : 'skills'}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {category.skills.map((skill) => (
                      <div
                        key={skill._id}
                        className="group rounded-xl border border-gray-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700 transition group-hover:bg-blue-50 group-hover:text-blue-600">
                              {skill.icon ? (
                                <span className="text-xs font-bold">
                                  {skill.icon}
                                </span>
                              ) : (
                                <Code2 size={19} />
                              )}
                            </div>

                            <h3 className="truncate font-semibold text-gray-900">
                              {skill.name}
                            </h3>
                          </div>

                          <span className="text-xs font-medium text-gray-400">
                            #{skill.displayOrder ?? 0}
                          </span>
                        </div>

                        <div className="mt-5 border-t border-gray-100 pt-4">
                          <span
                            className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${
                              proficiencyStyles[skill.proficiency] ||
                              proficiencyStyles.intermediate
                            }`}
                          >
                            {skill.proficiency
                              ? skill.proficiency.charAt(0).toUpperCase() +
                                skill.proficiency.slice(1)
                              : 'Intermediate'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              );
            })}
          </div>
        )}
      </section>

      {/* Contact CTA */}
      <section className="border-t border-gray-200 bg-gray-50">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-950">
              Have a project in mind?
            </h2>

            <p className="mt-2 text-sm leading-7 text-gray-500">
              Let's discuss how these skills can contribute to your next project.
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg !bg-blue-600 px-5 py-3 text-sm font-semibold !text-white transition hover:!bg-blue-700"
          >
            Get in Touch
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Skills;