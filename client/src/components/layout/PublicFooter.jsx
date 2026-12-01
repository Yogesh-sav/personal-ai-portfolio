
import { Link } from 'react-router-dom';
import { GitBranch, ExternalLink, Mail, ArrowUp } from 'lucide-react';

const navigation = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Skills', path: '/skills' },
  { name: 'Experience', path: '/experience' },
  { name: 'Education', path: '/education' },
  { name: 'Contact', path: '/contact' },
];

const PublicFooter = () => {
  return (
    <footer className="border-t border-gray-200 bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link
              to="/"
              className="text-2xl font-bold tracking-tight text-white"
            >
              Yogesh<span className="text-blue-500"></span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-gray-400">
              AI/ML Developer focused on building practical software
              solutions through machine learning, web development,
              and intelligent systems.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
              {navigation.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="text-sm text-gray-400 transition hover:text-white"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Connect
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-400">
              Interested in working together or discussing a project?
              Get in touch.
            </p>

            <div className="mt-5 flex items-center gap-4">
              <a
                href="https://github.com/Yogesh-sav"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Github"
                className="rounded-lg border border-gray-700 p-2.5 transition hover:border-gray-500 hover:text-white"
              >
                <GitBranch size={19} />
              </a>

              <a
                href="https://www.linkedin.com/in/yogeshdhakal/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="rounded-lg border border-gray-700 p-2.5 transition hover:border-gray-500 hover:text-white"
              >
                <ExternalLink size={19} />      
              </a>

              <a
                href="mailto:dhakalyogesh7@gmail.com"
                aria-label="Send email"
                className="rounded-lg border border-gray-700 p-2.5 transition hover:border-gray-500 hover:text-white"
                >
                <Mail size={19} />
                </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-800 pt-6 sm:flex-row">
          <p className="text-center text-xs text-gray-500">
            Copyright {new Date().getFullYear()} Yogesh Dhakal. All rights reserved.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 text-xs text-gray-400 transition hover:text-white"
          >
            Back to top
            <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default PublicFooter;
