
import { useCallback, useEffect, useState } from 'react';
import {
  UserRound,
  Save,
  RefreshCw,
  LoaderCircle,
  GitBranch,
  ExternalLink,
  Mail,
  MapPin,
  Image,
  FileText,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../services/api';

const initialForm = {
  name: '',
  title: '',
  introduction: '',
  about: '',
  email: '',
  location: '',
  githubUrl: '',
  linkedinUrl: '',
  profileImage: '',
  resumeUrl: '',
};

const ManageProfile = () => {
  const [form, setForm] = useState(initialForm);
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedResume, setSelectedResume] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const loadProfile = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await api.get('/profiles');

      if (response.data?.data) {
        const profile = response.data.data;

        setForm({
          name: profile.name || '',
          title: profile.title || '',
          introduction: profile.introduction || '',
          about: profile.about || '',
          email: profile.email || '',
          location: profile.location || '',
          githubUrl: profile.githubUrl || '',
          linkedinUrl: profile.linkedinUrl || '',
          profileImage: profile.profileImage || '',
          resumeUrl: profile.resumeUrl || '',
        });

        setProfileExists(true);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setForm(initialForm);
        setProfileExists(false);
        setError('');
      } else {
        const message =
          err.response?.data?.message || 'Failed to load profile';

        setError(message);
        toast.error(message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: '',
    }));
  };


  const handleFileUpload = async (file, type) => {
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    const isImage = type === 'image';

    const allowedTypes = isImage
      ? ['image/jpeg', 'image/png', 'image/webp']
      : ['application/pdf'];

    const maxSize = isImage ? 5 * 1024 * 1024 : 10 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      toast.error(
        isImage
          ? 'Select a JPG, PNG, or WebP image.'
          : 'Select a PDF document.'
      );
      return;
    }

    if (file.size > maxSize) {
      toast.error(
        isImage
          ? 'Image must not exceed 5 MB.'
          : 'Resume must not exceed 10 MB.'
      );
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    const setUploading = isImage
      ? setUploadingImage
      : setUploadingResume;

    const setSelected = isImage
      ? setSelectedImage
      : setSelectedResume;

    const field = isImage ? 'profileImage' : 'resumeUrl';
    const endpoint = isImage ? '/uploads/image' : '/uploads/resume';

    try {
      setUploading(true);

      const response = await api.post(endpoint, formData);

      const uploadedUrl = response.data?.data?.url;

      if (!uploadedUrl) {
        throw new Error('Upload succeeded but no file URL was returned.');
      }

      setForm((previous) => ({
        ...previous,
        [field]: uploadedUrl,
      }));

      setSelected(null);

      toast.success(
        isImage
          ? 'Profile image uploaded successfully.'
          : 'Resume uploaded successfully.'
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'File upload failed.';

      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = 'Name is required.';
    }

    if (form.email.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(form.email.trim())) {
        errors.email = 'Enter a valid email address.';
      }
    }

    const urlFields = [
      ['githubUrl', 'GitBranch URL'],
      ['linkedinUrl', 'ExternalLink URL'],
      ['resumeUrl', 'Resume URL'],
    ];

    urlFields.forEach(([field, label]) => {
      const value = form[field].trim();

      if (!value) return;

      try {
        const parsed = new URL(value);

        if (!['http:', 'https:'].includes(parsed.protocol)) {
          errors[field] = `${label} must start with http:// or https://.`;
        }
      } catch {
        errors[field] = `Enter a valid ${label.toLowerCase()}.`;
      }
    });

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      toast.error('Please correct the highlighted fields.');
      return;
    }

    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        typeof value === 'string' ? value.trim() : value,
      ])
    );

    try {
      setSaving(true);
      setError('');

      if (profileExists) {
        await api.put('/profiles', payload);
        toast.success('Profile updated successfully.');
      } else {
        await api.post('/profiles', payload);
        toast.success('Profile created successfully.');
      }

      await loadProfile(true);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to save profile';

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border ${
      fieldErrors[field] ? 'border-red-400' : 'border-gray-300'
    } px-3 py-2.5 text-sm outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100`;

  const FieldError = ({ field }) =>
    fieldErrors[field] ? (
      <p className="mt-1 text-xs text-red-600">{fieldErrors[field]}</p>
    ) : null;

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderCircle className="animate-spin text-gray-500" size={28} />
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Manage Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage the personal information displayed across your portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadProfile(true)}
          disabled={refreshing || saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <UserRound className="mt-0.5 text-gray-500" size={20} />
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {profileExists ? 'Existing profile' : 'Profile not created yet'}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {profileExists
              ? 'Changes will update your existing portfolio profile.'
              : 'Complete the form below to create your portfolio profile.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <UserRound className="text-gray-600" size={21} />
            <div>
              <h2 className="font-semibold text-gray-900">
                Personal Information
              </h2>
              <p className="text-sm text-gray-500">
                Basic information about you.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Full Name *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                className={inputClass('name')}
                required
              />
              <FieldError field="name" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Professional Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. AI Developer"
                className={inputClass('title')}
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Mail size={15} />
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass('email')}
              />
              <FieldError field="email" />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <MapPin size={15} />
                Location
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="City, Country"
                className={inputClass('location')}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-gray-900">
              Introduction and About
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Content used in your portfolio's introduction and about sections.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Short Introduction
              </label>
              <textarea
                name="introduction"
                value={form.introduction}
                onChange={handleChange}
                rows={3}
                placeholder="Write a short introduction for your homepage..."
                className={inputClass('introduction')}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                About Me
              </label>
              <textarea
                name="about"
                value={form.about}
                onChange={handleChange}
                rows={6}
                placeholder="Write more about your background, interests, goals, and experience..."
                className={inputClass('about')}
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-gray-900">
              Social Profiles
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Add links to your professional profiles.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <GitBranch size={16} />
                GitHub URL
              </label>
              <input
                name="githubUrl"
                value={form.githubUrl}
                onChange={handleChange}
                placeholder="https://github.com/username"
                className={inputClass('githubUrl')}
              />
              <FieldError field="githubUrl" />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <ExternalLink size={16} />
                LinkedIn URL
              </label>
              <input
                name="linkedinUrl"
                value={form.linkedinUrl}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/username"
                className={inputClass('linkedinUrl')}
              />
              <FieldError field="linkedinUrl" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-gray-900">
              Media and Documents
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Provide publicly accessible URLs for your image and resume.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Image size={16} />
                Profile Image URL
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setSelectedImage(event.target.files?.[0] || null)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              />

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleFileUpload(selectedImage, 'image')}
                  disabled={!selectedImage || uploadingImage}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploadingImage ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Image size={16} />
                  )}
                  {uploadingImage ? 'Uploading...' : 'Upload Image'}
                </button>

                <span className="text-xs text-gray-500">
                  JPG, PNG, or WebP. Maximum 5 MB.
                </span>
              </div>

              {form.profileImage && (
                <div className="mt-3">
                  <p className="mb-2 text-xs text-gray-500">Image preview</p>
                  <img
                    src={form.profileImage}
                    alt="Profile preview"
                    className="h-24 w-24 rounded-xl border border-gray-200 object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = 'block';
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700">
                <FileText size={16} />
                Resume URL
              </label>

              <input
                type="file"
                accept="application/pdf"
                onChange={(event) =>
                  setSelectedResume(event.target.files?.[0] || null)
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              />

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleFileUpload(selectedResume, 'resume')}
                  disabled={!selectedResume || uploadingResume}
                  className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploadingResume ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <FileText size={16} />
                  )}
                  {uploadingResume ? 'Uploading...' : 'Upload CV'}
                </button>

                <span className="text-xs text-gray-500">
                  PDF only. Maximum 10 MB.
                </span>
              </div>

              {form.resumeUrl && (
                <a
                  href={form.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
                >
                  <FileText size={16} />
                  View uploaded CV
                  <ExternalLink size={14} />
                </a>
              )}

              <FieldError field="resumeUrl" />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          {form.githubUrl && (
            <a
              href={form.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <GitBranch size={16} />
              Preview GitHub
              <ExternalLink size={14} />
            </a>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving
              ? 'Saving...'
              : profileExists
                ? 'Update Profile'
                : 'Create Profile'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ManageProfile;
