import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import { getPageTitle } from '../config/navigation.js';

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  return (
    <div className="app-shell">
      <div className={`app-shell__overlay ${mobileOpen ? 'app-shell__overlay--visible' : ''}`} onClick={() => setMobileOpen(false)} />
      <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="app-shell__main">
        <Topbar title={title} onMenuToggle={() => setMobileOpen((current) => !current)} />
        <main className="app-shell__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

