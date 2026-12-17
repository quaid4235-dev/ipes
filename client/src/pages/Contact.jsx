import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';

function telHref(n) { return `tel:+${String(n || '').replace(/\D+/g, '')}`; }

export default function Contact() {
  const { settings, hours, whatsappLink } = useSettings();
  const mapUrl = settings.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}` : '#';

  return (
    <>
      <section className="page-head"><div className="container"><p className="eyebrow">Contact</p><h1>Contact IPES</h1></div></section>
      <section className="section"><div className="container grid g2">
        <div className="card">
          <h2>Reach us</h2>
          <address>{settings.address}</address>
          <ul className="plain mt">
            <li><a href={whatsappLink} target="_blank" rel="noopener noreferrer">WhatsApp: {settings.whatsapp_main}</a></li>
            <li><a href={telHref(settings.phone_2)}>Phone / WhatsApp: {settings.phone_2}</a></li>
            <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
            {settings.facebook && <li><a href={settings.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
            {settings.tiktok && <li><a href={settings.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a></li>}
          </ul>
          <div className="btns"><a className="btn btn-outline-navy btn-sm" href={mapUrl} target="_blank" rel="noopener noreferrer">Search address on Google Maps</a></div>
        </div>
        <div className="card">
          <h2>Opening hours</h2>
          <div className="table-wrap">
            <table><tbody>
              {hours.map(([d, t]) => <tr key={d}><th scope="row">{d}</th><td>{t}</td></tr>)}
            </tbody></table>
          </div>
          <p className="post-meta">Times shown in Pakistan Standard Time.</p>
          <div className="btns"><Link className="btn btn-teal" to="/apply">Apply Now</Link></div>
        </div>
      </div></section>
    </>
  );
}
