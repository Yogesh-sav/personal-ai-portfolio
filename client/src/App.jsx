import { lazy, Suspense } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { Toaster } from 'react-hot-toast';

// Layouts
const PublicLayout = lazy(
  () => import('./components/layout/PublicLayout')
);

const AdminLayout = lazy(
  () => import('./components/layout/AdminLayout')
);

const ProtectedRoute = lazy(
  () => import('./components/layout/ProtectedRoute')
);

// Public pages
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const Skills = lazy(() => import('./pages/Skills'));
const Experience = lazy(() => import('./pages/Experience'));
const Education = lazy(() => import('./pages/Education'));
const Contact = lazy(() => import('./pages/Contact'));

// Admin pages
const AdminLogin = lazy(
  () => import('./pages/admin/AdminLogin')
);

const Dashboard = lazy(
  () => import('./pages/admin/Dashboard')
);

const ManageProjects = lazy(
  () => import('./pages/admin/ManageProjects')
);

const ManageSkills = lazy(
  () => import('./pages/admin/ManageSkills')
);

const ManageExperience = lazy(
  () => import('./pages/admin/ManageExperience')
);

const ManageEducation = lazy(
  () => import('./pages/admin/ManageEducation')
);

const ManageProfile = lazy(
  () => import('./pages/admin/ManageProfile')
);

const ManageKnowledge = lazy(
  () => import('./pages/admin/ManageKnowledge')
);

const ManageMessages = lazy(
  () => import('./pages/admin/ManageMessages')
);

const RouteLoading = () => (
  <div
    className="flex min-h-screen items-center justify-center bg-white"
    aria-busy="true"
  >
    <p className="text-sm font-medium text-gray-500">
      Loading page...
    </p>
  </div>
);

const NotFound = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-2 text-gray-600">
        Page not found.
      </p>
    </div>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />

      <Suspense fallback={<RouteLoading />}>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />

            <Route
              path="/projects/:slug"
              element={<ProjectDetails />}
            />

            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/education" element={<Education />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Admin login */}
          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* Protected admin routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/admin"
              element={<AdminLayout />}
            >
              <Route index element={<Dashboard />} />

              <Route
                path="projects"
                element={<ManageProjects />}
              />

              <Route
                path="skills"
                element={<ManageSkills />}
              />

              <Route
                path="experience"
                element={<ManageExperience />}
              />

              <Route
                path="education"
                element={<ManageEducation />}
              />

              <Route
                path="profile"
                element={<ManageProfile />}
              />

              <Route
                path="knowledge"
                element={<ManageKnowledge />}
              />

              <Route
                path="messages"
                element={<ManageMessages />}
              />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="/404" element={<NotFound />} />

          <Route
            path="*"
            element={<Navigate to="/404" replace />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;