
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
  BriefcaseBusiness,
  LoaderCircle,
} from 'lucide-react';

import toast from 'react-hot-toast';
import api from '../../services/api';

const employmentTypes = [
  { value: 'internship', label: 'Internship' },
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'freelance', label: 'Freelance' },
  { value: 'other', label: 'Other' },
];

const initialForm = {
  company: '',
  position: '',
  employmentType: 'other',
  location: '',
  description: '',
  technologies: '',
  startDate: '',
  endDate: '',
  currentlyWorking: false,
  displayOrder: 0,
  isPublished: true,
};

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-200';

const formatDate = (date) => {
  if (!date) return '';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toISOString().slice(0, 10);
};

const formatDisplayDate = (date) => {
  if (!date) return 'Present';

  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const ManageExperience = () => {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [employmentFilter, setEmploymentFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const loadExperiences = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setLoadError('');

    try {
      const response = await api.get('/experiences/admin');
      setExperiences(response.data.data || []);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Failed to load experience records';

      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadExperiences();
  }, [loadExperiences]);

  const filteredExperiences = useMemo(() => {
    return experiences.filter((experience) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        experience.company,
        experience.position,
        experience.location,
        ...(experience.technologies || []),
      ].some((value) => (value || '').toLowerCase().includes(query));

      const matchesType =
        employmentFilter === 'all' ||
        experience.employmentType === employmentFilter;

      return matchesSearch && matchesType;
    });
  }, [experiences, search, employmentFilter]);

  const stats = useMemo(() => ({
    total: experiences.length,
    current: experiences.filter((item) => item.currentlyWorking).length,
    internships: experiences.filter(
      (item) => item.employmentType === 'internship'
    ).length,
    companies: new Set(
      experiences.map((item) => item.company.trim().toLowerCase())
    ).size,
  }), [experiences]);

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

  const openEditModal = (experience) => {
    setEditingId(experience._id);

    setForm({
      company: experience.company || '',
      position: experience.position || '',
      employmentType: experience.employmentType || 'other',
      location: experience.location || '',
      description: experience.description || '',
      technologies: (experience.technologies || []).join(', '),
      startDate: formatDate(experience.startDate),
      endDate: formatDate(experience.endDate),
      currentlyWorking: Boolean(experience.currentlyWorking),
      displayOrder: experience.displayOrder ?? 0,
      isPublished: experience.isPublished ?? true,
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

    if (!form.company.trim()) {
      newErrors.company = 'Company is required';
    }

    if (!form.position.trim()) {
      newErrors.position = 'Position is required';
    }

    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!form.startDate) {
      newErrors.startDate = 'Start date is required';
    }

    if (
      form.startDate &&
      form.endDate &&
      !form.currentlyWorking &&
      form.endDate < form.startDate
    ) {
      newErrors.endDate = 'End date cannot be earlier than start date';
    }

    if (
      !Number.isInteger(Number(form.displayOrder)) ||
      !Number.isFinite(Number(form.displayOrder))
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
      company: form.company.trim(),
      position: form.position.trim(),
      employmentType: form.employmentType,
      location: form.location.trim(),
      description: form.description.trim(),
      technologies: form.technologies
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      startDate: form.startDate,
      endDate: form.currentlyWorking || !form.endDate
        ? null
        : form.endDate,
      currentlyWorking: form.currentlyWorking,
      displayOrder: Number(form.displayOrder),
      isPublished: form.isPublished,
    };

    try {
      if (editingId) {
        await api.put(`/experiences/${editingId}`, payload);
        toast.success('Experience updated successfully');
      } else {
        await api.post('/experiences', payload);
        toast.success('Experience created successfully');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await loadExperiences(true);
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

  const handleDelete = async (experience) => {
    const confirmed = window.confirm(
      `Delete the experience at ${experience.company}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/experiences/${experience._id}`);

      setExperiences((previous) =>
        previous.filter((item) => item._id !== experience._id)
      );

      toast.success('Experience deleted successfully');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        'Failed to delete experience'
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Manage Experience
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your professional experience and employment history.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus size={18} />
          Add Experience
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Experiences', value: stats.total },
          { label: 'Currently Working', value: stats.current },
          { label: 'Internships', value: stats.internships },
          { label: 'Companies', value: stats.companies },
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
            placeholder="Search company, position, location, or technology..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <select
          value={employmentFilter}
          onChange={(event) => setEmploymentFilter(event.target.value)}
          className={`${inputClass} sm:w-52`}
        >
          <option value="all">All Employment Types</option>

          {employmentTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => loadExperiences(true)}
          disabled={refreshing}
          title="Refresh experiences"
          className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={refreshing ? 'animate-spin' : ''}
          />
        </button>
      </div>

      {/* Experience list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Experience Records
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            {filteredExperiences.length} of {experiences.length} records
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading experiences...
          </div>
        ) : loadError ? (
          <div className="py-16 text-center">
            <p className="text-sm text-red-600">{loadError}</p>

            <button
              type="button"
              onClick={() => loadExperiences()}
              className="mt-3 text-sm font-medium text-gray-900 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredExperiences.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
              <BriefcaseBusiness size={24} />
            </div>

            <h3 className="mt-4 font-medium text-gray-900">
              {experiences.length === 0
                ? 'No experience added yet'
                : 'No matching experience found'}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {experiences.length === 0
                ? 'Start by adding your first experience.'
                : 'Try changing your search or employment filter.'}
            </p>

            {experiences.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                <Plus size={17} />
                Add First Experience
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredExperiences.map((experience) => (
              <div
                key={experience._id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
                    <BriefcaseBusiness size={21} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">
                      {experience.position}
                    </h3>

                    <p className="mt-0.5 text-sm text-gray-600">
                      {experience.company}
                      {experience.location && ` · ${experience.location}`}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        {employmentTypes.find(
                          (type) => type.value === experience.employmentType
                        )?.label || 'Other'}
                      </span>

                      {experience.currentlyWorking && (
                        <span className="rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                          Current
                        </span>
                      )}

                      <span
                        className={`rounded-md px-2 py-1 text-xs font-medium ${
                          experience.isPublished !== false
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {experience.isPublished !== false ? 'Published' : 'Unpublished'}
                      </span>

                      <span className="text-xs text-gray-500">
                        {formatDisplayDate(experience.startDate)}
                        {' – '}
                        {experience.currentlyWorking
                          ? 'Present'
                          : formatDisplayDate(experience.endDate)}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                      {experience.description}
                    </p>

                    {experience.technologies?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {experience.technologies.map((technology, index) => (
                          <span
                            key={`${technology}-${index}`}
                            className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600"
                          >
                            {technology}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-3 text-xs text-gray-400">
                      Display order: {experience.displayOrder ?? 0}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(experience)}
                    aria-label={`Edit experience at ${experience.company}`}
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(experience)}
                    aria-label={`Delete experience at ${experience.company}`}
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
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? 'Edit Experience' : 'Add Experience'}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Enter your employment details below.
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
                  Company *
                </label>

                <input
                  type="text"
                  value={form.company}
                  onChange={(event) => updateField('company', event.target.value)}
                  className={inputClass}
                  placeholder="e.g. ABC Technologies"
                  required
                />

                {errors.company && (
                  <p className="mt-1 text-xs text-red-600">{errors.company}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Position *
                </label>

                <input
                  type="text"
                  value={form.position}
                  onChange={(event) => updateField('position', event.target.value)}
                  className={inputClass}
                  placeholder="e.g. Software Developer Intern"
                  required
                />

                {errors.position && (
                  <p className="mt-1 text-xs text-red-600">{errors.position}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Employment Type
                  </label>

                  <select
                    value={form.employmentType}
                    onChange={(event) => updateField('employmentType', event.target.value)}
                    className={inputClass}
                  >
                    {employmentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Location
                  </label>

                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => updateField('location', event.target.value)}
                    className={inputClass}
                    placeholder="e.g. Kathmandu, Nepal"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Description *
                </label>

                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  className={inputClass}
                  placeholder="Describe your responsibilities and achievements..."
                  required
                />

                {errors.description && (
                  <p className="mt-1 text-xs text-red-600">{errors.description}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Technologies
                </label>

                <input
                  type="text"
                  value={form.technologies}
                  onChange={(event) => updateField('technologies', event.target.value)}
                  className={inputClass}
                  placeholder="Python, Django, PostgreSQL"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Separate technologies with commas.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Start Date *
                  </label>

                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(event) => updateField('startDate', event.target.value)}
                    className={inputClass}
                    required
                  />

                  {errors.startDate && (
                    <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    End Date
                  </label>

                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(event) => updateField('endDate', event.target.value)}
                    className={inputClass}
                    disabled={form.currentlyWorking}
                  />

                  {errors.endDate && (
                    <p className="mt-1 text-xs text-red-600">{errors.endDate}</p>
                  )}
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.currentlyWorking}
                  onChange={(event) => {
                    const checked = event.target.checked;

                    setForm((previous) => ({
                      ...previous,
                      currentlyWorking: checked,
                      endDate: checked ? '' : previous.endDate,
                    }));

                    setErrors((previous) => ({
                      ...previous,
                      endDate: '',
                    }));
                  }}
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-gray-900"
                />

                <span>
                  <span className="block text-sm font-medium text-gray-800">
                    I currently work here
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    The experience will display as ongoing.
                  </span>
                </span>
              </label>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Display Order
                </label>

                <input
                  type="number"
                  step="1"
                  value={form.displayOrder}
                  onChange={(event) => updateField('displayOrder', event.target.value)}
                  className={inputClass}
                  placeholder="0"
                />

                {errors.displayOrder && (
                  <p className="mt-1 text-xs text-red-600">{errors.displayOrder}</p>
                )}

                <p className="mt-1 text-xs text-gray-400">
                  Lower numbers appear first.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  id="experience-is-published"
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) =>
                    updateField('isPublished', event.target.checked)
                  }
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-gray-900"
                />

                <div>
                  <label
                    htmlFor="experience-is-published"
                    className="text-sm font-medium text-gray-800"
                  >
                    Published
                  </label>

                  <p className="mt-1 text-xs text-gray-500">
                    Published experience records are visible on the public portfolio and available to the chatbot.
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
                      : 'Add Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageExperience;
