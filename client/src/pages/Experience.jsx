
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Code2,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';

const employmentLabels = {
  internship: 'Internship',
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  freelance: 'Freelance',
  other: 'Other',
};

const formatDate = (date) => {
  if (!date) return 'Present';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const Experience = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchExperiences = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/experiences');
      setExperiences(response.data?.data ?? []);
    } catch (err) {
      console.error('Failed to load experience:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load experience information. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  return (
    <main className="min-h-screen bg-white">
      {/* Page heading */}
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              My Journey
            </p>

            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
              Experience<span className="text-blue-600">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
              My professional experience, internships, and practical work
              across software development and technology.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Experience records */}
      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <LoaderCircle
              size={34}
              className="animate-spin text-blue-600"
            />
            <p className="mt-4 text-sm text-gray-500">
              Loading experience...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={fetchExperiences}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
            <BriefcaseBusiness
              size={40}
              className="mx-auto text-gray-400"
            />

            <h2 className="mt-5 text-xl font-semibold text-gray-900">
              No experience added yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Professional experience will appear here when available.
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute bottom-6 left-[15px] top-6 hidden w-px bg-gray-200 sm:block" />

            <div className="space-y-10">
              {experiences.map((experience, index) => (
                <motion.article
                  key={experience._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(index * 0.08, 0.3),
                  }}
                  className="relative sm:pl-12"
                >
                  {/* Timeline marker */}
                  <div className="absolute left-[8px] top-7 hidden h-[15px] w-[15px] rounded-full border-[3px] border-blue-600 bg-white sm:block" />

                  <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:border-gray-300 hover:shadow-md sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            {employmentLabels[experience.employmentType] || 'Other'}
                          </span>

                          {experience.currentlyWorking && (
                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              Currently Working
                            </span>
                          )}
                        </div>

                        <h2 className="mt-4 text-xl font-bold text-gray-950 sm:text-2xl">
                          {experience.position}
                        </h2>

                        <p className="mt-1 text-base font-medium text-blue-700">
                          {experience.company}
                        </p>
                      </div>

                      <div className="shrink-0 rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-600">
                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} />
                          {formatDate(experience.startDate)}
                          {' – '}
                          {experience.currentlyWorking
                            ? 'Present'
                            : formatDate(experience.endDate)}
                        </span>
                      </div>
                    </div>

                    {experience.location && (
                      <p className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                        <MapPin size={16} className="shrink-0" />
                        {experience.location}
                      </p>
                    )}

                    <div className="mt-6 border-t border-gray-100 pt-5">
                      <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                        {experience.description}
                      </p>
                    </div>

                    {experience.technologies?.length > 0 && (
                      <div className="mt-6">
                        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                          <Code2 size={15} />
                          Technologies and Tools
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {experience.technologies.map((technology, techIndex) => (
                            <span
                              key={`${technology}-${techIndex}`}
                              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

export default Experience;