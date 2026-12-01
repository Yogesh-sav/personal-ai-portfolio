
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  BookOpen,
  LoaderCircle,
  Eye,
  EyeOff,
  FileText,
  Link as LinkIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../services/api';

const categories = [
  'project',
  'skill',
  'experience',
  'education',
  'profile',
  'other',
];

const initialForm = {
  title: '',
  content: '',
  category: 'profile',
  relatedProject: '',
  keywords: '',
  isPublished: true,
};

const categoryStyles = {
  project: 'bg-blue-50 text-blue-700',
  skill: 'bg-purple-50 text-purple-700',
  experience: 'bg-amber-50 text-amber-700',
  education: 'bg-green-50 text-green-700',
  profile: 'bg-indigo-50 text-indigo-700',
  other: 'bg-gray-100 text-gray-700',
};

const ManageKnowledge = () => {
  const [knowledge, setKnowledge] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [publicationFilter, setPublicationFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [publishingId, setPublishingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const loadKnowledge = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get('/knowledge/admin');
      setKnowledge(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load knowledge entries.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      const response = await api.get('/projects/admin');
      setProjects(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to load related projects.'
      );
    }
  }, []);

  useEffect(() => {
    loadKnowledge();
    loadProjects();
  }, [loadKnowledge, loadProjects]);

  const filteredKnowledge = useMemo(() => {
    return knowledge.filter((item) => {
      const matchesCategory =
        categoryFilter === 'all' ||
        item.category === categoryFilter;

      const matchesPublication =
        publicationFilter === 'all' ||
        (publicationFilter === 'published' && item.isPublished) ||
        (publicationFilter === 'unpublished' && !item.isPublished);

      const searchText = search.toLowerCase();

      const searchableValues = [
        item.title,
        item.content,
        item.category,
        item.relatedProject?.title,
        ...(item.keywords || []),
      ];

      const matchesSearch = searchableValues
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(searchText)
        );

      return (
        matchesCategory &&
        matchesPublication &&
        matchesSearch
      );
    });
  }, [knowledge, categoryFilter, publicationFilter, search]);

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

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title || '',
      content: item.content || '',
      category: item.category || 'other',
      relatedProject:
        item.relatedProject?._id ||
        item.relatedProject ||
        '',
      keywords: (item.keywords || []).join(', '),
      isPublished: Boolean(item.isPublished),
    });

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

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category,
      relatedProject: form.relatedProject || null,
      keywords: form.keywords
        .split(',')
        .map((keyword) => keyword.trim())
        .filter(Boolean),
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await api.put(`/knowledge/${editingId}`, payload);
        toast.success('Knowledge updated successfully.');
      } else {
        await api.post('/knowledge', payload);
        toast.success('Knowledge created successfully.');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await loadKnowledge(true);
    } catch (error) {
      const apiErrors = error.response?.data?.errors || [];

      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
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
        'Unable to save knowledge entry.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(item._id);

      await api.delete(`/knowledge/${item._id}`);

      setKnowledge((current) =>
        current.filter((entry) => entry._id !== item._id)
      );

      toast.success('Knowledge deleted successfully.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to delete knowledge.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const togglePublication = async (item) => {
    try {
      setPublishingId(item._id);

      const nextStatus = !item.isPublished;

      await api.put(`/knowledge/${item._id}`, {
        isPublished: nextStatus,
      });

      setKnowledge((current) =>
        current.map((entry) =>
          entry._id === item._id
            ? { ...entry, isPublished: nextStatus }
            : entry
        )
      );

      toast.success(
        nextStatus
          ? 'Knowledge published successfully.'
          : 'Knowledge unpublished successfully.'
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Unable to update publication status.'
      );
    } finally {
      setPublishingId(null);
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

  const publishedCount = knowledge.filter(
    (item) => item.isPublished
  ).length;

  const unpublishedCount = knowledge.length - publishedCount;

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Page header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <BookOpen size={16} />
            <span>Management / Knowledge Base</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Manage Knowledge
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage the information your AI portfolio assistant uses to answer questions.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              loadKnowledge(true);
              loadProjects();
            }}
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
            Add Knowledge
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: 'Total Entries',
            value: knowledge.length,
            icon: FileText,
          },
          {
            label: 'Published',
            value: publishedCount,
            icon: Eye,
          },
          {
            label: 'Unpublished',
            value: unpublishedCount,
            icon: EyeOff,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="rounded-lg bg-gray-100 p-3">
                <Icon size={20} className="text-gray-600" />
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  {item.label}
                </p>

                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {loading ? '—' : item.value}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Search and filters */}
      <section className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search titles, content, keywords..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-gray-900"
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </option>
          ))}
        </select>

        <select
          value={publicationFilter}
          onChange={(event) => setPublicationFilter(event.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-gray-900"
        >
          <option value="all">All publication statuses</option>
          <option value="published">Published</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </section>

      {/* Knowledge list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            Knowledge Entries
          </h2>

          <span className="text-sm text-gray-500">
            {filteredKnowledge.length} result(s)
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
            <LoaderCircle
              size={28}
              className="animate-spin text-gray-500"
            />
          </div>
        ) : filteredKnowledge.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <BookOpen
              size={36}
              className="mx-auto text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-900">
              {knowledge.length === 0
                ? 'No knowledge entries yet'
                : 'No matching entries'}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {knowledge.length === 0
                ? 'Add information about your portfolio to prepare the chatbot.'
                : 'Try changing your search or filters.'}
            </p>

            {knowledge.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                <Plus size={16} />
                Create your first entry
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredKnowledge.map((item) => (
              <article
                key={item._id}
                className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">
                      {item.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          categoryStyles[item.category] ||
                          categoryStyles.other
                        }`}
                      >
                        {item.category}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.isPublished
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                  </div>

                  <FileText
                    size={20}
                    className="shrink-0 text-gray-400"
                  />
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-gray-600 line-clamp-4">
                  {item.content}
                </p>

                {item.relatedProject && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <LinkIcon size={14} />
                    <span>
                      Related project: {item.relatedProject.title}
                    </span>
                  </div>
                )}

                {(item.keywords || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.keywords.slice(0, 6).map((keyword) => (
                      <span
                        key={keyword}
                        className="rounded bg-gray-50 px-2 py-1 text-xs text-gray-600"
                      >
                        {keyword}
                      </span>
                    ))}

                    {item.keywords.length > 6 && (
                      <span className="px-1 py-1 text-xs text-gray-400">
                        +{item.keywords.length - 6} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => togglePublication(item)}
                    disabled={publishingId === item._id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    {publishingId === item._id ? (
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                      />
                    ) : item.isPublished ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}

                    {item.isPublished ? 'Unpublish' : 'Publish'}
                  </button>

                  <span className="flex-1" />

                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item._id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === item._id ? (
                      <LoaderCircle
                        size={14}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={14} />
                    )}

                    Delete
                  </button>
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
                  {editingId ? 'Edit Knowledge' : 'Create Knowledge'}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Add information for your AI portfolio assistant.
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

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto p-6"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Title *
                </label>

                <input
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    updateField('title', event.target.value)
                  }
                  className={inputClass('title')}
                  placeholder="e.g. About my AI portfolio"
                  required
                />

                <FieldError field="title" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Content *
                </label>

                <textarea
                  rows={12}
                  value={form.content}
                  onChange={(event) =>
                    updateField('content', event.target.value)
                  }
                  className={inputClass('content')}
                  placeholder="Write detailed, factual information that the chatbot can use to answer questions..."
                  required
                />

                <p className="mt-1 text-xs text-gray-400">
                  Use clear, specific information. Avoid vague or unsupported claims.
                </p>

                <FieldError field="content" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField('category', event.target.value)
                  }
                  className={inputClass('category')}
                  required
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>

                <FieldError field="category" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Related Project
                </label>

                <select
                  value={form.relatedProject}
                  onChange={(event) =>
                    updateField('relatedProject', event.target.value)
                  }
                  className={inputClass('relatedProject')}
                >
                  <option value="">No related project</option>

                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.title}
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-gray-400">
                  Optionally connect this entry to an existing portfolio project.
                </p>

                <FieldError field="relatedProject" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Keywords
                </label>

                <input
                  type="text"
                  value={form.keywords}
                  onChange={(event) =>
                    updateField('keywords', event.target.value)
                  }
                  className={inputClass('keywords')}
                  placeholder="Python, machine learning, Django, AI"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate keywords with commas.
                </p>

                <FieldError field="keywords" />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) =>
                    updateField('isPublished', event.target.checked)
                  }
                  className="h-4 w-4 accent-gray-900"
                />

                <div>
                  <p className="text-sm font-medium text-gray-800">
                    Publish this entry
                  </p>

                  <p className="text-xs text-gray-500">
                    Published entries can be used by the public chatbot.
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
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={16} />
                  )}

                  {submitting
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Create Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageKnowledge;
