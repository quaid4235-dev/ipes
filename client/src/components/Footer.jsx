import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';

function telHref(n) { return `tel:+${String(n || '').replace(/\D+/g, '')}`; }

function LocationIcon() {
  return (
    <svg className="foot-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22s7-6.1 7-13a7 7 0 1 0-14 0c0 6.9 7 13 7 13Zm0-10.5A3.5 3.5 0 1 1 12 4a3.5 3.5 0 0 1 0 7Z" fill="currentColor" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="foot-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22a10 10 0 1 1 10-10 10 10 0 0 1-10 10Zm0-2a8 8 0 1 0-8-8 8 8 0 0 0 8 8Zm1-8.3 3.2 1.9-1 1.7-4.2-2.5V6h2v5.7Z" fill="currentColor" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="foot-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24c1.1.36 2.3.56 3.6.56a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.3 21 3 13.7 3 4.6a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.56 3.6a1 1 0 0 1-.24 1l-2.22 2.2Z" fill="currentColor" />
    </svg>
  );
}

export default function Footer() {
  const { settings, hours, whatsappLink } = useSettings();
  const year = new Date().getFullYear();

  return (
    <>
      <footer className="site-footer">
        <div className="container foot-bar">
          <Link className="foot-brand" to="/">
            <img src="/assets/img/logo-192.png" width="56" height="56" alt="IPES logo" />
            <span><strong>IPES</strong><small>Institute for Professional<br />English Studies, Peshawar</small></span>
          </Link>
          <p className="foot-item"><LocationIcon /><span><span className="sr">Address: </span>{settings.address}</span></p>
          <div className="foot-item">
            <ClockIcon />
            <ul className="plain">
              {hours.map(([d, t]) => <li key={d}>{d}: {t}</li>)}
            </ul>
          </div>
          <p className="foot-item">
            <PhoneIcon />
            <span>
              <a href={whatsappLink}>{settings.whatsapp_main}</a><br />
              <a href={telHref(settings.phone_2)}>{settings.phone_2}</a><br />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </span>
          </p>
          <p className="socials">
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" aria-label="IPES on Facebook (opens in a new tab)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3.3 0-6 2.7-6 6v2H5v4h3v5h4v-5h3l1-4h-4v-2c0-1.1.9-2 2-2Z" fill="currentColor" /></svg>
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" aria-label="IPES on TikTok (opens in a new tab)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.7 4c.3 1.9 1.4 3.4 3.3 4.1v3.2a8.2 8.2 0 0 1-3.3-.8v5.2a5.7 5.7 0 1 1-5.7-5.7c.4 0 .8 0 1.2.1v3.2a2.7 2.7 0 1 0 1.5 2.4V3h3v1Z" fill="currentColor" /></svg>
              </a>
            )}
          </p>
        </div>
        <div className="container copy">
          <Link to="/courses">Courses</Link> · <Link to="/study-abroad">Study Abroad</Link> · <Link to="/apply">Admission form</Link> · <Link to="/verify-certificate">Verify Certificate</Link> · <Link to="/privacy">Privacy Notice</Link> · <Link className="foot-admin-login" to="/admin/login">Login</Link> · © {year} IPES Peshawar
        </div>
      </footer>
      <a className="wa-float" href={whatsappLink} target="_blank" rel="noopener noreferrer" aria-label="Enquire on WhatsApp (opens in a new tab)">
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" /></svg>
        <span className="sr">Enquire on WhatsApp</span>
      </a>
    </>
  );
}
