
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  GraduationCap,
  LoaderCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../services/api';

const initialForm = {
  institution: '',
  degree: '',
  fieldOfStudy: '',
  location: '',
  startDate: '',
  endDate: '',
  currentlyStudying: false,
  grade: '',
  description: '',
  displayOrder: 0,
  isPublished: true,
};

const formatDateInput = (date) => {
  if (!date) return '';
  return new Date(date).toISOString().slice(0, 10);
};

const formatDisplayDate = (date) => {
  if (!date) return 'Present';

  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

const ManageEducation = () => {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadEducation = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await api.get('/educations/admin');
      setEducation(response.data.data || []);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to load education records';

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadEducation();
  }, [loadEducation]);

  const filteredEducation = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return education;

    return education.filter((item) =>
      [
        item.institution,
        item.degree,
        item.fieldOfStudy,
        item.location,
        item.grade,
        item.description,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [education, search]);

  const currentCount = education.filter(
    (item) => item.currentlyStudying
  ).length;

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      institution: item.institution || '',
      degree: item.degree || '',
      fieldOfStudy: item.fieldOfStudy || '',
      location: item.location || '',
      startDate: formatDateInput(item.startDate),
      endDate: formatDateInput(item.endDate),
      currentlyStudying: Boolean(item.currentlyStudying),
      grade: item.grade || '',
      description: item.description || '',
      displayOrder: item.displayOrder ?? 0,
      isPublished: item.isPublished ?? true,
    });

    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm });
    setFormError('');
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox'
        ? checked
        : name === 'displayOrder'
          ? value
          : value,
      ...(name === 'currentlyStudying' && checked
        ? { endDate: '' }
        : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!form.institution.trim() || !form.degree.trim()) {
      setFormError('Institution and degree are required.');
      return;
    }

    if (!form.startDate) {
      setFormError('Start date is required.');
      return;
    }

    if (
      !form.currentlyStudying &&
      form.endDate &&
      form.endDate < form.startDate
    ) {
      setFormError('End date cannot be earlier than start date.');
      return;
    }

    const displayOrder = Number(form.displayOrder);

    if (!Number.isInteger(displayOrder)) {
      setFormError('Display order must be a whole number.');
      return;
    }

    const payload = {
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      fieldOfStudy: form.fieldOfStudy.trim(),
      location: form.location.trim(),
      startDate: form.startDate,
      endDate: form.currentlyStudying || !form.endDate
        ? null
        : form.endDate,
      currentlyStudying: form.currentlyStudying,
      grade: form.grade.trim(),
      description: form.description.trim(),
      displayOrder,
      isPublished: form.isPublished,
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/educations/${editingId}`, payload);
        toast.success('Education updated successfully');
      } else {
        await api.post('/educations', payload);
        toast.success('Education created successfully');
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });
      await loadEducation(true);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to save education record';

      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this education record? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/educations/${id}`);
      toast.success('Education record deleted successfully');
      await loadEducation(true);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete education record'
      );
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manage Education
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your academic background and qualifications.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          <Plus size={18} />
          Add Education
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Records</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {education.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Currently Studying</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {currentCount}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Institutions</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {new Set(
              education.map((item) => item.institution.toLowerCase())
            ).size}
          </p>
        </div>
      </div>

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
            placeholder="Search institution, degree, field, location..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
          />
        </div>

        <button
          type="button"
          onClick={() => loadEducation(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {error && !loading && (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => loadEducation()}
            className="text-sm font-medium text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center rounded-xl border border-gray-200 bg-white py-16">
          <LoaderCircle className="animate-spin text-gray-500" size={28} />
        </div>
      ) : filteredEducation.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <GraduationCap className="mx-auto text-gray-400" size={36} />
          <h3 className="mt-4 font-semibold text-gray-900">
            {search ? 'No matching records' : 'No education records yet'}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {search
              ? 'Try changing your search term.'
              : 'Add your academic background to display it on your portfolio.'}
          </p>

          {!search && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
            >
              <Plus size={17} />
              Add Education
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEducation.map((item) => (
            <article
              key={item._id}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="flex min-w-0 gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                    <GraduationCap size={24} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">
                      {item.institution}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {item.degree}
                      {item.fieldOfStudy && ` â€¢ ${item.fieldOfStudy}`}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {formatDisplayDate(item.startDate)} â€”{' '}
                      {item.currentlyStudying
                        ? 'Present'
                        : formatDisplayDate(item.endDate)}
                    </p>

                    {item.location && (
                      <p className="mt-1 text-sm text-gray-500">
                        {item.location}
                      </p>
                    )}

                    {item.grade && (
                      <p className="mt-2 text-sm text-gray-600">
                        Grade: {item.grade}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {item.description}
                      </p>
                    )}

                    {item.currentlyStudying && (
                      <span className="mt-3 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                        Currently Studying
                      </span>
                    )}

                    <span
                      className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                        item.isPublished !== false
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {item.isPublished !== false ? 'Published' : 'Unpublished'}
                    </span>

                    <p className="mt-3 text-xs text-gray-400">
                      Display order: {item.displayOrder ?? 0}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-start gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit education"
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    title="Delete education"
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingId ? 'Edit Education' : 'Add Education'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter your academic information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="min-h-0 space-y-5 overflow-y-auto p-6"
            >
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Institution *
                  </label>
                  <input
                    name="institution"
                    value={form.institution}
                    onChange={handleChange}
                    required
                    placeholder="University or college"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Degree *
                  </label>
                  <input
                    name="degree"
                    value={form.degree}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Bachelor's Degree"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Field of Study
                  </label>
                  <input
                    name="fieldOfStudy"
                    value={form.fieldOfStudy}
                    onChange={handleChange}
                    placeholder="e.g. Artificial Intelligence"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Location
                  </label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="City, Country"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    onChange={handleChange}
                    disabled={form.currentlyStudying}
                    min={form.startDate || undefined}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3">
                <input
                  type="checkbox"
                  name="currentlyStudying"
                  checked={form.currentlyStudying}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 accent-gray-900"
                />
                <span className="text-sm font-medium text-gray-700">
                  I am currently studying here
                </span>
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Grade / GPA
                  </label>
                  <input
                    name="grade"
                    value={form.grade}
                    onChange={handleChange}
                    placeholder="e.g. 3.8 GPA, First Division"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    name="displayOrder"
                    value={form.displayOrder}
                    onChange={handleChange}
                    step="1"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    Lower numbers appear first.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Relevant coursework, achievements, or academic details..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-500 focus:ring-2 focus:ring-gray-100"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4">
                <input
                  type="checkbox"
                  name="isPublished"
                  checked={form.isPublished}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 rounded border-gray-300 accent-gray-900"
                />

                <span>
                  <span className="block text-sm font-medium text-gray-800">
                    Published
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    Published education records are visible on the public portfolio and available to the chatbot.
                  </span>
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default ManageEducation;
