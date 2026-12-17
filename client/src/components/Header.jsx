import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/courses', 'Courses'],
  ['/study-abroad', 'Study Abroad'],
  ['/instructors', 'Instructors'],
  ['/updates', 'Updates'],
  ['/contact', 'Contact'],
  ['/verify-certificate', 'Verify Certificate'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);
  const btnRef = useRef(null);

  // Mirrors assets/js/app.js: Escape closes, outside click closes, resize to desktop closes.
  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape' && open) { setOpen(false); btnRef.current?.focus(); } }
    function onClick(e) {
      if (open && navRef.current && !navRef.current.contains(e.target) && !btnRef.current.contains(e.target)) setOpen(false);
    }
    const mq = window.matchMedia('(min-width: 981px)');
    function onResize(m) { if (m.matches) setOpen(false); }
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    mq.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onClick);
      mq.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="container bar">
        <Link className="brand" to="/" aria-label="IPES Peshawar – home">
          <img src="/assets/img/logo-96.png" width="48" height="48" alt="" />
          <span><strong>IPES</strong><small>Institute for Professional English Studies</small></span>
        </Link>
        <button
          ref={btnRef}
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr">Menu</span><i aria-hidden="true"></i>
        </button>
        <nav id="site-nav" ref={navRef} className={`site-nav${open ? ' open' : ''}`} aria-label="Main">
          <ul>
            {NAV.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
              </li>
            ))}
          </ul>
          <Link className="btn btn-teal" to="/apply" onClick={() => setOpen(false)}>Apply Now</Link>
        </nav>
      </div>
    </header>
  );
}
