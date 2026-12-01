
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Wrench,
  BriefcaseBusiness,
  GraduationCap,
  ArrowUpRight,
  RefreshCw,
  LayoutDashboard,
  Clock,
  UserRound,
  MapPin,
  Mail,
  Pencil,
} from 'lucide-react';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    projects: 0,
    skills: 0,
    experiences: 0,
    education: 0,
  });

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');

      try {
        const [
          projectsResponse,
          skillsResponse,
          experiencesResponse,
          educationResponse,
          profileResponse,
        ] = await Promise.all([
          api.get('/projects'),
          api.get('/skills'),
          api.get('/experiences'),
          api.get('/educations'),
          api.get('/profiles'),
        ]);

        if (!active) return;

        setStats({
          projects: projectsResponse.data.count ?? 0,
          skills: skillsResponse.data.count ?? 0,
          experiences: experiencesResponse.data.count ?? 0,
          education: educationResponse.data.count ?? 0,
        });

        setProfile(profileResponse.data?.data ?? null);
      } catch (err) {
        if (!active) return;

        // A missing profile should not prevent dashboard statistics
        // from loading.
        if (err.config?.url?.includes('/profiles') &&
            err.response?.status === 404) {
          setProfile(null);
        } else {
          setError(
            err.response?.data?.message ||
            'Unable to load dashboard data. Please try again.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      active = false;
    };
  }, [retryCount]);

  const statCards = [
    {
      title: 'Visible Projects',
      value: stats.projects,
      icon: FolderKanban,
      path: '/admin/projects',
      description: 'Completed and in-progress projects',
    },
    {
      title: 'Skills',
      value: stats.skills,
      icon: Wrench,
      path: '/admin/skills',
      description: 'Total skills in your portfolio',
    },
    {
      title: 'Experience',
      value: stats.experiences,
      icon: BriefcaseBusiness,
      path: '/admin/experience',
      description: 'Professional experience records',
    },
    {
      title: 'Education',
      value: stats.education,
      icon: GraduationCap,
      path: '/admin/education',
      description: 'Education records',
    },
  ];

  const quickActions = [
    {
      title: 'Manage Projects',
      description: 'Add, edit, and organize your projects.',
      path: '/admin/projects',
      icon: FolderKanban,
    },
    {
      title: 'Manage Skills',
      description: 'Update your technical and professional skills.',
      path: '/admin/skills',
      icon: Wrench,
    },
    {
      title: 'Manage Experience',
      description: 'Maintain your work and internship history.',
      path: '/admin/experience',
      icon: BriefcaseBusiness,
    },
    {
      title: 'Manage Education',
      description: 'Update your academic background.',
      path: '/admin/education',
      icon: GraduationCap,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Dashboard heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Welcome back, {user?.username || user?.name || 'Admin'}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your portfolio content from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRetryCount((count) => count + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh data
        </button>
      </section>

      {/* Profile overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Profile Overview
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your public portfolio identity.
            </p>
          </div>

          <Link
            to="/admin/profile"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Pencil size={15} />
            Edit Profile
          </Link>
        </div>

        {profile ? (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt={profile.name || 'Profile'}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-400">
                  <UserRound size={36} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-semibold text-gray-900">
                {profile.name}
              </h3>

              <p className="mt-1 text-sm font-medium text-gray-600">
                {profile.title || 'No professional title added'}
              </p>

              <div className="mt-3 flex flex-col gap-2 text-sm text-gray-500 sm:flex-row sm:flex-wrap sm:gap-5">
                {profile.email && (
                  <span className="flex items-center gap-2 break-all">
                    <Mail size={15} />
                    {profile.email}
                  </span>
                )}

                {profile.location && (
                  <span className="flex items-center gap-2">
                    <MapPin size={15} />
                    {profile.location}
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-gray-50 px-4 py-6 text-center">
            <UserRound className="mx-auto mb-2 text-gray-400" size={28} />
            <p className="text-sm font-medium text-gray-700">
              No profile information available.
            </p>
            <Link
              to="/admin/profile"
              className="mt-2 inline-block text-sm font-semibold text-gray-900 hover:underline"
            >
              Create your profile
            </Link>
          </div>
        )}
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Portfolio Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Current records stored in your database.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.title}
                to={card.path}
                className="group rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-400 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-gray-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-900"
                  />
                </div>

                <div className="mt-5">
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-gray-900">
                    {loading ? '—' : error ? '—' : card.value}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Navigate directly to portfolio management.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.path}
                className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 transition hover:border-gray-400 hover:shadow-sm"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                  <Icon size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={19}
                  className="shrink-0 text-gray-400 group-hover:text-gray-900"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Activity placeholder */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
            <Clock size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Recent Activity
            </h2>
            <p className="text-sm text-gray-500">
              Track changes made to your portfolio.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-gray-50 px-4 py-8 text-center">
          <p className="text-sm font-medium text-gray-700">
            No activity recorded yet.
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Activity tracking will be available when an audit log is implemented.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;