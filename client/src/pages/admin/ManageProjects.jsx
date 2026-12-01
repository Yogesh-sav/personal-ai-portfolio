
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  GitBranch,
  Star,
  X,
  Save,
  RefreshCw,
  FolderKanban,
  LoaderCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../services/api';

const initialForm = {
  title: '',
  slug: '',
  shortDescription: '',
  description: '',
  technologies: '',
  category: '',
  image: '',
  githubUrl: '',
  liveUrl: '',
  featured: false,
  status: 'completed',
  displayOrder: 0,
};

const slugify = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const getStatusStyle = (status) => {
  const styles = {
    completed: 'bg-green-50 text-green-700',
    'in-progress': 'bg-blue-50 text-blue-700',
    planned: 'bg-amber-50 text-amber-700',
  };

  return styles[status] || 'bg-gray-100 text-gray-700';
};

const ManageProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const loadProjects = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get('/projects/admin');
      setProjects(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load projects.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesStatus =
        statusFilter === 'all' ||
        project.status === statusFilter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        project.title,
        project.shortDescription,
        project.category,
        project.slug,
        ...(project.technologies || []),
      ]
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(searchText)
        );

      return matchesStatus && matchesSearch;
    });
  }, [projects, search, statusFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setSlugTouched(false);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      slug: project.slug || '',
      shortDescription: project.shortDescription || '',
      description: project.description || '',
      technologies: (project.technologies || []).join(', '),
      category: project.category || '',
      image: project.image || '',
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
      featured: Boolean(project.featured),
      status: project.status || 'completed',
      displayOrder: project.displayOrder ?? 0,
    });

    setSlugTouched(false);
    setFieldErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setFieldErrors({});
  };

  const handleTitleChange = (value) => {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [field]: '',
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      technologies: form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      category: form.category.trim(),
      image: form.image.trim(),
      githubUrl: form.githubUrl.trim(),
      liveUrl: form.liveUrl.trim(),
      featured: form.featured,
      status: form.status,
      displayOrder: Number(form.displayOrder),
    };

    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, payload);
        toast.success('Project updated successfully.');
      } else {
        await api.post('/projects', payload);
        toast.success('Project created successfully.');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await loadProjects(true);
    } catch (error) {
      const apiErrors = error.response?.data?.errors || [];

      if (apiErrors.length > 0) {
        const errors = Object.fromEntries(
          apiErrors.map(({ field, message }) => [
            field,
            message,
          ])
        );

        setFieldErrors(errors);
      }

      toast.error(
        error.response?.data?.message ||
        'Unable to save project.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(project._id);

      await api.delete(`/projects/${project._id}`);

      setProjects((current) =>
        current.filter((item) => item._id !== project._id)
      );

      toast.success('Project deleted successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to delete project.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 ${
      fieldErrors[field]
        ? 'border-red-400'
        : 'border-gray-300'
    }`;

  const FieldError = ({ field }) =>
    fieldErrors[field] ? (
      <p className="mt-1 text-xs text-red-600">
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Page header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <FolderKanban size={16} />
            <span>Management / Projects</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Manage Projects
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create, edit, organize, and manage your portfolio projects.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadProjects(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            <Plus size={17} />
            Add Project
          </button>
        </div>
      </section>

      {/* Project statistics */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total Projects', value: projects.length },
          {
            label: 'Completed',
            value: projects.filter((p) => p.status === 'completed').length,
          },
          {
            label: 'In Progress',
            value: projects.filter((p) => p.status === 'in-progress').length,
          },
          {
            label: 'Featured',
            value: projects.filter((p) => p.featured).length,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-4"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {loading ? '—' : item.value}
            </p>
          </div>
        ))}
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects, technologies, categories..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-gray-900"
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="in-progress">In Progress</option>
          <option value="planned">Planned</option>
        </select>
      </section>

      {/* Project list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            Projects
          </h2>

          <span className="text-sm text-gray-500">
            {filteredProjects.length} result(s)
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
            <LoaderCircle
              size={28}
              className="animate-spin text-gray-500"
            />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <FolderKanban
              size={36}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-900">
              {projects.length === 0
                ? 'No projects yet'
                : 'No matching projects'}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {projects.length === 0
                ? 'Add your first project to start building your portfolio.'
                : 'Try changing your search or status filter.'}
            </p>

            {projects.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                <Plus size={16} />
                Create your first project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredProjects.map((project) => (
              <article
                key={project._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:border-gray-300 hover:shadow-sm"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row">

                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.title}
                      className="h-28 w-full rounded-lg border border-gray-100 object-cover sm:w-36"
                    />
                  ) : (
                    <div className="flex h-28 w-full shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-400 sm:w-36">
                      <FolderKanban size={30} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {project.title}
                      </h3>

                      {project.featured && (
                        <Star
                          size={15}
                          className="fill-amber-400 text-amber-500"
                        />
                      )}
                    </div>

                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {project.shortDescription}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusStyle(project.status)}`}
                      >
                        {project.status}
                      </span>

                      {project.category && (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                          {project.category}
                        </span>
                      )}

                      <span className="text-xs text-gray-400">
                        Order: {project.displayOrder ?? 0}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(project.technologies || []).slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-gray-50 px-2 py-1 text-xs text-gray-600"
                        >
                          {tech}
                        </span>
                      ))}

                      {(project.technologies || []).length > 5 && (
                        <span className="px-1 py-1 text-xs text-gray-400">
                          +{project.technologies.length - 5} more
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub repository"
                          className="text-gray-500 hover:text-gray-900"
                        >
                          <GitBranch size={17} />
                        </a>
                      )}

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Live project"
                          className="text-gray-500 hover:text-gray-900"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}

                      <span className="flex-1" />

                      <button
                        type="button"
                        onClick={() => openEditModal(project)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        disabled={deletingId === project._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === project._id ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <Trash2 size={14} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Create / edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? 'Edit Project' : 'Create Project'}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Enter the project information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={submitting}
                aria-label="Close modal"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="min-h-0 space-y-5 overflow-y-auto p-6">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Project Title *
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  className={inputClass('title')}
                  placeholder="e.g. Cryptocurrency Price Prediction"
                  required
                />

                <FieldError field="title" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Project Slug *
                </label>

                <input
                  type="text"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    updateField('slug', event.target.value.toLowerCase());
                  }}
                  className={inputClass('slug')}
                  placeholder="cryptocurrency-price-prediction"
                  required
                />

                <FieldError field="slug" />

                <p className="mt-1 text-xs text-gray-400">
                  Used in the project URL. Lowercase letters, numbers, and hyphens only.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Short Description *
                </label>

                <textarea
                  rows={2}
                  value={form.shortDescription}
                  onChange={(event) =>
                    updateField('shortDescription', event.target.value)
                  }
                  className={inputClass('shortDescription')}
                  placeholder="A brief summary of the project..."
                  required
                />

                <FieldError field="shortDescription" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full Description *
                </label>

                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(event) =>
                    updateField('description', event.target.value)
                  }
                  className={inputClass('description')}
                  placeholder="Explain the project, its purpose, implementation, and results..."
                  required
                />

                <FieldError field="description" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Technologies
                </label>

                <input
                  type="text"
                  value={form.technologies}
                  onChange={(event) =>
                    updateField('technologies', event.target.value)
                  }
                  className={inputClass('technologies')}
                  placeholder="Python, React, MongoDB, Docker"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate technologies with commas.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Category
                </label>

                <input
                  type="text"
                  value={form.category}
                  onChange={(event) =>
                    updateField('category', event.target.value)
                  }
                  className={inputClass('category')}
                  placeholder="e.g. Machine Learning"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Project Image URL
                </label>

                <input
                  type="url"
                  value={form.image}
                  onChange={(event) =>
                    updateField('image', event.target.value)
                  }
                  className={inputClass('image')}
                  placeholder="https://example.com/project-image.png"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    GitHub URL
                  </label>

                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(event) =>
                      updateField('githubUrl', event.target.value)
                    }
                    className={inputClass('githubUrl')}
                    placeholder="https://github.com/username/repo"
                  />

                  <FieldError field="githubUrl" />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Live Demo URL
                  </label>

                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(event) =>
                      updateField('liveUrl', event.target.value)
                    }
                    className={inputClass('liveUrl')}
                    placeholder="https://example.com"
                  />

                  <FieldError field="liveUrl" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField('status', event.target.value)
                    }
                    className={inputClass('status')}
                  >
                    <option value="completed">Completed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="planned">Planned</option>
                  </select>

                  <FieldError field="status" />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Display Order
                  </label>

                  <input
                    type="number"
                    step="1"
                    value={form.displayOrder}
                    onChange={(event) =>
                      updateField('displayOrder', event.target.value)
                    }
                    className={inputClass('displayOrder')}
                  />

                  <FieldError field="displayOrder" />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) =>
                    updateField('featured', event.target.checked)
                  }
                  className="h-4 w-4 accent-gray-900"
                />

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Featured Project
                  </p>
                  <p className="text-xs text-gray-500">
                    Highlight this project in your portfolio.
                  </p>
                </div>
              </label>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}

                  {submitting
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProjects;
