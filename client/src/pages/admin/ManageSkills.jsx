import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  Code2,
  LoaderCircle,
} from 'lucide-react';

import toast from 'react-hot-toast';
import api from '../../services/api';

const categories = [
  { value: 'programming', label: 'Programming' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
  { value: 'database', label: 'Database' },
  { value: 'machine-learning', label: 'Machine Learning' },
  { value: 'devops', label: 'DevOps' },
  { value: 'tools', label: 'Tools' },
  { value: 'other', label: 'Other' },
];

const proficiencies = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const initialForm = {
  name: '',
  category: 'programming',
  proficiency: 'intermediate',
  icon: '',
  displayOrder: 0,
  isPublished: true,
};

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200';

const getCategoryLabel = (value) =>
  categories.find((item) => item.value === value)?.label || value;

const getProficiencyStyle = (value) => {
  const styles = {
    beginner: 'bg-blue-50 text-blue-700',
    intermediate: 'bg-amber-50 text-amber-700',
    advanced: 'bg-green-50 text-green-700',
  };

  return styles[value] || 'bg-gray-100 text-gray-700';
};

const ManageSkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadSkills = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setLoadError('');

    try {
      const response = await api.get('/skills/admin');
      setSkills(response.data.data || []);
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to load skills';

      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesSearch =
        skill.name.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === 'all' ||
        skill.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [skills, search, categoryFilter]);

  const stats = useMemo(() => ({
    total: skills.length,
    advanced: skills.filter(
      (skill) => skill.proficiency === 'advanced'
    ).length,
    intermediate: skills.filter(
      (skill) => skill.proficiency === 'intermediate'
    ).length,
    categories: new Set(skills.map((skill) => skill.category)).size,
  }), [skills]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (skill) => {
    setEditingId(skill._id);

    setForm({
      name: skill.name || '',
      category: skill.category || 'programming',
      proficiency: skill.proficiency || 'intermediate',
      icon: skill.icon || '',
      displayOrder: skill.displayOrder ?? 0,
      isPublished: skill.isPublished ?? true,
    });

    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = 'Skill name is required';
    }

    const displayOrder = Number(form.displayOrder);

    if (
      !Number.isInteger(displayOrder) ||
      !Number.isFinite(displayOrder)
    ) {
      newErrors.displayOrder = 'Display order must be a whole number';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      proficiency: form.proficiency,
      icon: form.icon.trim(),
      displayOrder: Number(form.displayOrder),
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await api.put(`/skills/${editingId}`, payload);
        toast.success('Skill updated successfully');
      } else {
        await api.post('/skills', payload);
        toast.success('Skill created successfully');
      }

      closeModal();
      await loadSkills(true);
    } catch (error) {
      const responseErrors = error.response?.data?.errors;

      if (responseErrors?.length) {
        const fieldErrors = {};

        responseErrors.forEach((item) => {
          fieldErrors[item.field] = item.message;
        });

        setErrors(fieldErrors);
      }

      toast.error(
        error.response?.data?.message || 'Something went wrong'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (skill) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${skill.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/skills/${skill._id}`);

      setSkills((previous) =>
        previous.filter((item) => item._id !== skill._id)
      );

      toast.success('Skill deleted successfully');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to delete skill'
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Manage Skills
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Add, organize, and manage your technical skills.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800"
        >
          <Plus size={18} />
          Add Skill
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {[
          { label: 'Total Skills', value: stats.total },
          { label: 'Advanced', value: stats.advanced },
          { label: 'Intermediate', value: stats.intermediate },
          { label: 'Categories Used', value: stats.categories },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-gray-200 bg-white p-5"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>

            <p className="mt-2 text-2xl font-semibold text-gray-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search skills..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className={`${inputClass} sm:w-56`}
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => loadSkills(true)}
          disabled={refreshing}
          title="Refresh skills"
          className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={refreshing ? 'animate-spin' : ''}
          />
        </button>
      </div>

      {/* Skills list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Your Skills
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {filteredSkills.length} of {skills.length} skills
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading skills...
          </div>
        ) : loadError ? (
          <div className="py-16 text-center">
            <p className="text-sm text-red-600">{loadError}</p>

            <button
              type="button"
              onClick={() => loadSkills()}
              className="mt-3 text-sm font-medium text-gray-900 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredSkills.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
              <Code2 size={24} />
            </div>

            <h3 className="mt-4 font-medium text-gray-900">
              {skills.length === 0
                ? 'No skills added yet'
                : 'No matching skills found'}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {skills.length === 0
                ? 'Start by adding your first skill.'
                : 'Try changing your search or category filter.'}
            </p>

            {skills.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                <Plus size={17} />
                Add First Skill
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredSkills.map((skill) => (
              <div
                key={skill._id}
                className="flex flex-col gap-4 px-5 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                    {skill.icon ? (
                      <span className="text-sm font-semibold">
                        {skill.icon}
                      </span>
                    ) : (
                      <Code2 size={20} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900">
                      {skill.name}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        {getCategoryLabel(skill.category)}
                      </span>

                      <span
                        className={`rounded-md px-2 py-1 text-xs font-medium ${getProficiencyStyle(skill.proficiency)}`}
                      >
                        {skill.proficiency
                          ? skill.proficiency.charAt(0).toUpperCase() +
                            skill.proficiency.slice(1)
                          : 'Intermediate'}
                      </span>

                      <span
                        className={`rounded-md px-2 py-1 text-xs font-medium ${
                          skill.isPublished !== false
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {skill.isPublished !== false ? 'Published' : 'Unpublished'}
                      </span>

                      <span className="text-xs text-gray-400">
                        Order: {skill.displayOrder ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(skill)}
                    aria-label={`Edit ${skill.name}`}
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(skill)}
                    aria-label={`Delete ${skill.name}`}
                    className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

            {/* Modal header */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? 'Edit Skill' : 'Add Skill'}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Enter the skill information below.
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

            {/* Modal form */}
            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto p-6"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Skill Name *
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    updateField('name', event.target.value)
                  }
                  className={inputClass}
                  placeholder="e.g. Python"
                  required
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name}
                  </p>
                )}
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
                  className={inputClass}
                  required
                >
                  {categories.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Proficiency *
                </label>

                <select
                  value={form.proficiency}
                  onChange={(event) =>
                    updateField('proficiency', event.target.value)
                  }
                  className={inputClass}
                >
                  {proficiencies.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Icon (Optional)
                </label>

                <input
                  type="text"
                  value={form.icon}
                  onChange={(event) =>
                    updateField('icon', event.target.value)
                  }
                  className={inputClass}
                  placeholder="e.g. Python, JS, React"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Enter a short text label. This field does not automatically load an icon library.
                </p>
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
                  className={inputClass}
                  placeholder="0"
                />

                {errors.displayOrder && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.displayOrder}
                  </p>
                )}

                <p className="mt-1 text-xs text-gray-400">
                  Lower numbers appear first.
                </p>
              </div>


              <div className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  id="skill-is-published"
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) =>
                    updateField('isPublished', event.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-gray-300"
                />

                <div>
                  <label
                    htmlFor="skill-is-published"
                    className="text-sm font-medium text-gray-800"
                  >
                    Published
                  </label>
                  <p className="mt-1 text-xs text-gray-500">
                    Published skills are visible on the public portfolio and available to the chatbot.
                  </p>
                </div>
              </div>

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
                      : 'Add Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSkills;