
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Mail,
  MapPin,
  GitBranch,
  ExternalLink,
  Send,
  ArrowUpRight,
  LoaderCircle,
  MessageSquare,
} from 'lucide-react';
import api from '../services/api';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

const Contact = () => {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profiles');
        setProfile(response.data?.data ?? null);
      } catch (error) {
        console.error('Failed to load contact profile:', error);
        setProfileError(true);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const validateForm = () => {
    const newErrors = {};

    if (form.name.trim().length < 2) {
      newErrors.name = 'Name must contain at least 2 characters.';
    } else if (form.name.trim().length > 100) {
      newErrors.name = 'Name cannot exceed 100 characters.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Enter a valid email address.';
    } else if (form.email.trim().length > 254) {
      newErrors.email = 'Email cannot exceed 254 characters.';
    }

    if (form.subject.trim().length < 3) {
      newErrors.subject = 'Subject must contain at least 3 characters.';
    } else if (form.subject.trim().length > 150) {
      newErrors.subject = 'Subject cannot exceed 150 characters.';
    }

    if (form.message.trim().length < 10) {
      newErrors.message = 'Message must contain at least 10 characters.';
    } else if (form.message.trim().length > 5000) {
      newErrors.message = 'Message cannot exceed 5000 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      toast.error('Please correct the highlighted fields.');
      return;
    }

    setSubmitting(true);

    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      toast.success('Your message has been received.');
      setForm(initialForm);
      setErrors({});
    } catch (error) {
      const responseMessage = error.response?.data?.message;

      if (error.response?.status === 400 && error.response?.data?.errors) {
        const backendErrors = {};

        error.response.data.errors.forEach((item) => {
          backendErrors[item.field] = item.message;
        });

        setErrors(backendErrors);
      }

      toast.error(
        responseMessage || 'Unable to send your message. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const name = profile?.name || 'Portfolio Owner';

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
              Get in Touch
            </p>

            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Let's Connect<span className="text-blue-500">.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-gray-400">
              Have a project idea, opportunity, or question? Send me a
              message and I'll get back to you.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact content */}
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-24">
        {/* Contact information */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            Contact Information
          </p>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-950">
            Let's discuss something.
          </h2>

          <p className="mt-4 leading-8 text-gray-600">
            Whether it's collaboration, software development, AI,
            or an interesting opportunity, I'm open to meaningful
            conversations.
          </p>

          <div className="mt-10 space-y-6">
            {profileLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-16 rounded-xl bg-gray-100" />
                <div className="h-16 rounded-xl bg-gray-100" />
              </div>
            ) : (
              <>
                {profile?.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="group flex items-start gap-4 rounded-xl border border-gray-200 p-5 transition hover:border-blue-300 hover:shadow-sm"
                  >
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                      <Mail size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-gray-900">
                        Email
                      </p>
                      <p className="mt-1 break-all text-sm text-gray-600">
                        {profile.email}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={18}
                      className="text-gray-400 transition group-hover:text-blue-600"
                    />
                  </a>
                )}

                {profile?.location && (
                  <div className="flex items-start gap-4 rounded-xl border border-gray-200 p-5">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                      <MapPin size={21} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        Location
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {profile.location}
                      </p>
                    </div>
                  </div>
                )}

                {profileError && (
                  <p className="text-sm text-gray-500">
                    Some contact information could not be loaded.
                    You can still use the message form.
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mt-10">
            <p className="text-sm font-semibold text-gray-900">
              Find me online
            </p>

            <div className="mt-4 flex gap-3">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="rounded-lg border border-gray-200 p-3 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <GitBranch size={21} />
                </a>
              )}

              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="rounded-lg border border-gray-200 p-3 text-gray-600 transition hover:border-blue-300 hover:text-blue-600"
                >
                  <ExternalLink size={21} />
                </a>
              )}
            </div>
          </div>
        </motion.div>

        {/* Contact form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-9"
        >
          <div className="mb-8">
            <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
              <MessageSquare size={24} />
            </div>

            <h2 className="mt-5 text-2xl font-bold text-gray-950">
              Send a Message
            </h2>

            <p className="mt-2 text-sm leading-7 text-gray-500">
              Fill in the details below. I'll receive your message
              through the portfolio inbox.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Your Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {errors.name && (
                  <p className="mt-2 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {errors.email && (
                  <p className="mt-2 text-xs text-red-600">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Subject
              </label>

              <input
                id="subject"
                name="subject"
                type="text"
                maxLength={150}
                value={form.subject}
                onChange={handleChange}
                placeholder="What would you like to discuss?"
                aria-invalid={Boolean(errors.subject)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {errors.subject && (
                <p className="mt-2 text-xs text-red-600">
                  {errors.subject}
                </p>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="message"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Your Message
                </label>

                <span className="text-xs text-gray-400">
                  {form.message.length}/5000
                </span>
              </div>

              <textarea
                id="message"
                name="message"
                rows={6}
                maxLength={5000}
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                aria-invalid={Boolean(errors.message)}
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {errors.message && (
                <p className="mt-2 text-xs text-red-600">
                  {errors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Send Message
                </>
              )}
            </button>

            <p className="text-xs leading-6 text-gray-400">
              Your information will only be used to respond to your
              message.
            </p>
          </form>
        </motion.div>
      </section>
    </main>
  );
};

export default Contact;
