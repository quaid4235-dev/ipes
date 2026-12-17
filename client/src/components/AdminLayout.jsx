import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  ['/admin', 'Dashboard'],
  ['/admin/applications', 'Applications'],
  ['/admin/courses', 'Courses'],
  ['/admin/instructors', 'Instructors'],
  ['/admin/posts', 'Posts'],
  ['/admin/certificates', 'Certificates'],
  ['/admin/settings', 'Settings'],
  ['/admin/password', 'Password'],
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    function closeOnDesktop(event) {
      if (event.matches) setSidebarOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setSidebarOpen(false);
    }
    const desktop = window.matchMedia('(min-width: 981px)');
    desktop.addEventListener('change', closeOnDesktop);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('admin-drawer-open', sidebarOpen);
    return () => document.body.classList.remove('admin-drawer-open');
  }, [sidebarOpen]);

  async function handleLogout(e) {
    e.preventDefault();
    await logout();
    navigate('/admin/login');
  }

  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <header className="site-header is-dark admin-topbar">
        <div className="admin-topbar-inner">
          <button className="admin-menu-button" type="button" aria-expanded={sidebarOpen} aria-controls="admin-sidebar" onClick={() => setSidebarOpen((open) => !open)}>
            <span className="sr">Toggle admin menu</span><i aria-hidden="true" />
          </button>
          <Link className="brand" to="/admin">
            <img src="/assets/img/logo-192.png" width="40" height="40" alt="" />
            <span><strong>IPES Admin</strong></span>
          </Link>
          <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noopener noreferrer">View site</a>
        </div>
      </header>
      <div className="admin-layout">
        <button className={`admin-drawer-overlay ${sidebarOpen ? 'open' : ''}`} type="button" aria-label="Close admin menu" onClick={() => setSidebarOpen(false)} />
        <aside id="admin-sidebar" className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <nav className="admin-nav" aria-label="Admin">
            {LINKS.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/admin'} onClick={() => setSidebarOpen(false)}>{label}</NavLink>
            ))}
            <form onSubmit={handleLogout}>
              <button className="btn btn-outline-navy btn-sm" type="submit">Log out</button>
            </form>
          </nav>
        </aside>
        <main id="main" className="admin-main">
          <div className="admin-content">
            <Outlet />
          </div>
        </main>
      </div>
    </>
  );
}
