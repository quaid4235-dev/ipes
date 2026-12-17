import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../api/client.js';

const BLANK = { studentName: '', courseId: '', courseTitle: '', certificateNo: '', issueDate: new Date().toISOString().slice(0, 10), internalNotes: '' };

export default function CertificateEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cert, setCert] = useState(BLANK);
  const [courses, setCourses] = useState([]);
  const [suggestedNextNumber, setSuggestedNextNumber] = useState('');
  const [verificationDisplay, setVerificationDisplay] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const url = id ? `/admin/certificates/${id}` : '/admin/certificates/new';
    api.get(url).then((d) => {
      setCourses(d.courses);
      if (d.certificate) {
        setCert({
          studentName: d.certificate.studentName,
          courseId: d.certificate.course || '',
          courseTitle: d.certificate.courseTitle,
          certificateNo: d.certificate.certificateNo,
          issueDate: new Date(d.certificate.issueDate).toISOString().slice(0, 10),
          internalNotes: d.certificate.internalNotes || '',
        });
        setVerificationDisplay(d.certificate.verificationDisplay);
      } else {
        setSuggestedNextNumber(d.suggestedNextNumber);
      }
    }).catch(() => {});
  }, [id]);

  function onCourseChange(courseId) {
    const course = courses.find((c) => c._id === courseId);
    setCert((c) => ({ ...c, courseId, courseTitle: course ? course.name : c.courseTitle }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      if (id) await api.put(`/admin/certificates/${id}`, cert);
      else await api.post('/admin/certificates', cert);
      navigate('/admin/certificates');
    } catch (err) {
      setErrors(err.data?.errors || { _: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <p><Link to="/admin/certificates">← All certificates</Link></p>
      <h1>{id ? `Edit certificate ${cert.certificateNo}` : 'Issue certificate'}</h1>
      {errors._ && <p className="alert alert-error" role="alert">{errors._}</p>}

      {id && verificationDisplay && (
        <p className="note">Verification number: <strong>{verificationDisplay}</strong> (never changes, not shown to students on this screen as editable).</p>
      )}
      {!id && suggestedNextNumber && (
        <p className="note">Leave the certificate number blank to auto-assign the next number: <strong>{suggestedNextNumber}</strong>.</p>
      )}

      <form className="form" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="studentName">Student name</label>
          <input type="text" id="studentName" required maxLength="150" value={cert.studentName} onChange={(e) => setCert({ ...cert, studentName: e.target.value })} aria-invalid={!!errors.studentName} />
          {errors.studentName && <p className="field-error">{errors.studentName}</p>}
        </div>

        <div className="field">
          <label htmlFor="courseId">Course (optional — fills the title below)</label>
          <select id="courseId" value={cert.courseId} onChange={(e) => onCourseChange(e.target.value)}>
            <option value="">— No linked course —</option>
            {courses.map((c) => <option key={c._id} value={c._id}>{c.name}{!c.isActive ? ' (inactive)' : ''}</option>)}
          </select>
          {errors.courseId && <p className="field-error">{errors.courseId}</p>}
        </div>

        <div className="field">
          <label htmlFor="courseTitle">Course / qualification title (printed on the certificate)</label>
          <input type="text" id="courseTitle" required maxLength="190" value={cert.courseTitle} onChange={(e) => setCert({ ...cert, courseTitle: e.target.value })} aria-invalid={!!errors.courseTitle} />
          {errors.courseTitle && <p className="field-error">{errors.courseTitle}</p>}
        </div>

        <div className="field">
          <label htmlFor="certificateNo">Certificate number {!id && '(leave blank to auto-assign)'}</label>
          <input type="text" id="certificateNo" maxLength="40" placeholder={suggestedNextNumber || 'IPES-2026-0001'} value={cert.certificateNo} onChange={(e) => setCert({ ...cert, certificateNo: e.target.value })} aria-invalid={!!errors.certificateNo} />
          {errors.certificateNo && <p className="field-error">{errors.certificateNo}</p>}
        </div>

        <div className="field">
          <label htmlFor="issueDate">Issue date</label>
          <input type="date" id="issueDate" required value={cert.issueDate} onChange={(e) => setCert({ ...cert, issueDate: e.target.value })} aria-invalid={!!errors.issueDate} />
          {errors.issueDate && <p className="field-error">{errors.issueDate}</p>}
        </div>

        <div className="field">
          <label htmlFor="internalNotes">Internal notes (never shown publicly)</label>
          <textarea id="internalNotes" maxLength="5000" value={cert.internalNotes} onChange={(e) => setCert({ ...cert, internalNotes: e.target.value })} aria-invalid={!!errors.internalNotes} />
          {errors.internalNotes && <p className="field-error">{errors.internalNotes}</p>}
        </div>

        <div className="actions">
          <button className="btn btn-teal" type="submit" disabled={saving}>{saving ? 'Saving…' : id ? 'Save changes' : 'Issue certificate'}</button>
          <Link className="btn btn-outline-navy" to="/admin/certificates">Cancel</Link>
        </div>
      </form>
    </>
  );
}
