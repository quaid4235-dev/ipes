import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';

export default function CourseCard({ course }) {
  const { whatsappLink } = useSettings();
  return (
    <article className="card">
      <h3><Link to={`/courses/${course.slug}`}>{course.name}</Link></h3>
      <p>{course.summary}</p>
      <div className="pill-row"><span className="pill">Physical</span><span className="pill">Online</span></div>
      <div className="btns">
        <a className="btn btn-outline-navy btn-sm" href={whatsappLink} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp</a>
        <Link className="btn btn-teal btn-sm" to={`/apply?course=${encodeURIComponent(course.slug)}`}>Apply Now</Link>
      </div>
    </article>
  );
}
