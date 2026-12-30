import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/client.js';
import { sanitizeHtml } from '../utils/sanitize.js';
import { useSettings } from '../context/SettingsContext.jsx';

export default function CourseDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [course, setCourse] = useState(null);
  const [mode, setMode] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setCourse(null); setNotFound(false); setMode('');
    api.get(`/courses/${slug}`)
      .then((d) => setCourse(d.course))
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <section className="section"><div className="container">
        <h1>Course not found</h1>
        <p>We could not find that course. It may have been renamed or removed.</p>
        <Link className="btn btn-outline-navy" to="/courses">← Courses</Link>
      </div></section>
    );
  }
  if (!course) return <section className="section"><div className="container"><p>Loading…</p></div></section>;

  const isPrep = course.category?.slug === 'study-abroad';
  const waNumber = String(settings.whatsapp_main || '').replace(/\D+/g, '');
  const waMessage = `Hello IPES, I would like to enquire about ${course.name}${mode ? ` (${mode} classes)` : ''}. Please share the fees, duration and class timings.`;
  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;
  const applyHref = `/apply?course=${encodeURIComponent(course.slug)}${mode ? `&mode=${encodeURIComponent(mode)}` : ''}`;

  return (
    <>
      <section className="page-head"><div className="container">
        <p className="crumbs"><Link to={isPrep ? '/study-abroad' : '/courses'}>← {isPrep ? 'Study Abroad' : 'Courses'}</Link> · {course.category?.name}</p>
        <h1>{course.name}</h1>
        <div className="pill-row"><span className="pill">Physical</span><span className="pill">Online</span></div>
      </div></section>
      <section className="section"><div className="container article">
        <p className="lead">{course.summary}</p>
        {course.details && <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(course.details) }} />}
        {isPrep && <p>IPES offers preparation classes only. IPES is not an official test centre, and we do not promise admissions, visas or test results.</p>}
        <p className="note">For fees, course duration, and class timings, enquire on WhatsApp.</p>
        <div className="field mt">
          <label htmlFor="mode">Study mode (optional)</label>
          <select id="mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="">Not sure yet</option>
            <option>Physical</option>
            <option>Online</option>
          </select>
        </div>
        <div className="btns">
          <a className="btn btn-outline-navy" href={waHref} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
          <Link className="btn btn-teal" to={applyHref}>Apply Now</Link>
        </div>
      </div></section>
    </>
  );
}
