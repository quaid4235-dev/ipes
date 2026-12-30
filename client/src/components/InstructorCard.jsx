import { getMediaUrl } from '../utils/media.js';

function initials(name) {
  const cleaned = String(name).replace(/\b(Dr|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '');
  const parts = cleaned.trim().split(/\s+/);
  return ((parts[0] || '')[0] + (parts[parts.length - 1] || '')[0]).toUpperCase();
}

export default function InstructorCard({ instructor, full = true }) {
  return (
    <article className="card person">
      {instructor.photoPath
        ? <img className="avatar" src={getMediaUrl(instructor.photoPath)} width="160" height="160" loading="lazy" alt={`Portrait of ${instructor.name}`} />
        : <div className="avatar avatar-ph" role="img" aria-label={`Photo of ${instructor.name} to be added`}>{initials(instructor.name)}</div>}
      <h3>{instructor.name}</h3>
      <p className="role">{instructor.role}</p>
      {full && (
        <>
          <p>{instructor.bio}</p>
          <dl className="meta">
            {instructor.qualifications && <><dt>Qualifications</dt><dd>{instructor.qualifications}</dd></>}
            {instructor.subjects && <><dt>Subjects</dt><dd>{instructor.subjects}</dd></>}
            <dt>Teaching mode</dt><dd>{instructor.teachingModes}</dd>
          </dl>
        </>
      )}
    </article>
  );
}
