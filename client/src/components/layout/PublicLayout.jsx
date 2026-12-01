
import { Outlet } from 'react-router-dom';

import PublicNavbar from './PublicNavbar';
import PublicFooter from './PublicFooter';
import ChatWidget from '../chat/ChatWidget';

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />

      <ChatWidget />
    </div>
  );
};

export default PublicLayout;
