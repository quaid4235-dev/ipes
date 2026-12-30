import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client.js';

const EMPTY = { fullName: '', phone: '', email: '', mode: '', courseId: '', consent: false, website: '' };

export default function Apply() {
  const [params] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState(null);
  const [onceToken, setOnceToken] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    api.get('/apply/courses').then((d) => setCourses(d.courses)).catch(() => {});
    api.get('/apply/token').then((d) => setOnceToken(d.token)).catch(() => {});
  }, []);

  useEffect(() => {
    const mode = params.get('mode');
    if (['Physical', 'Online'].includes(mode)) update('mode', mode);
  }, [params]);

  useEffect(() => {
    const courseSlug = params.get('course');
    if (!courseSlug || !courses.length) return;
    const match = courses.find((c) => c.slug === courseSlug);
    if (match) update('courseId', match.id);
  }, [courses, params]);

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
  }

  function onPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) { setPhotoFile(null); setPhotoPreview(null); return; }
    const okType = /^image\/(jpeg|png|webp)$/.test(file.type);
    const maxBytes = 3 * 1024 * 1024;
    if (!okType) {
      setErrors((er) => ({ ...er, photo: 'Choose a JPG, PNG or WebP picture.' }));
      setPhotoFile(null); setPhotoPreview(null); e.target.value = '';
      return;
    }
    if (file.size > maxBytes) {
      setErrors((er) => ({ ...er, photo: `That picture is too large. Choose one under ${Math.round(maxBytes / 1048576)} MB.` }));
      setPhotoFile(null); setPhotoPreview(null); e.target.value = '';
      return;
    }
    setErrors((er) => { const { photo, ...rest } = er; return rest; });
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  }

  function clientValidate() {
    const e = {};
    const nameLen = values.fullName.trim().length;
    if (nameLen < 2 || nameLen > 150) e.fullName = 'Enter your full name.';
    if (!/^\+?[0-9 \-]{10,16}$/.test(values.phone.trim())) e.phone = 'Enter a valid phone number, for example +92 3xx xxxxxxx.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) e.email = 'Enter a valid email address.';
    if (!['Physical', 'Online'].includes(values.mode)) e.mode = 'Choose Physical or Online.';
    if (!values.courseId) e.courseId = 'Select a course or preparation service.';
    if (!values.consent) e.consent = 'Consent is required to submit your application.';
    if (!photoFile) e.photo = e.photo || 'Upload a profile picture (JPG, PNG or WebP).';
    return e;
  }

  async function onSubmit(e) {
    e.preventDefault();
    const clientErrors = clientValidate();
    if (Object.keys(clientErrors).length) { setErrors(clientErrors); return; }
    setSubmitting(true);
    setErrors({});
    try {
      const form = new FormData();
      form.append('fullName', values.fullName.trim());
      form.append('phone', values.phone.trim());
      form.append('email', values.email.trim());
      form.append('mode', values.mode);
      form.append('courseId', values.courseId);
      form.append('consent', values.consent ? '1' : '');
      form.append('website', values.website); // honeypot, always empty
      form.append('onceToken', onceToken);
      form.append('photo', photoFile);
      const data = await api.post('/apply', form, { isForm: true });
      setReference(data.reference);
    } catch (err) {
      if (err.status === 409) api.get('/apply/token').then((d) => setOnceToken(d.token)).catch(() => {});
      if (err.data?.errors) setErrors(err.data.errors);
      else setErrors({ _: err.message || 'We could not save your application. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <section className="section"><div className="container article">
        <p className="alert alert-success" role="status"><strong>Application received.</strong> Your application reference is <strong>{reference}</strong>. Status: Pending.</p>
        <p>Our staff will contact you using the phone number or email you provided. Please keep your reference number and quote it when you contact us.</p>
        <div className="btns"><Link className="btn btn-outline-navy" to="/">Back to home</Link></div>
      </div></section>
    );
  }

  // Group courses by category for the <optgroup> list.
  const grouped = [];
  for (const c of courses) {
    let g = grouped.find((x) => x.category === c.category);
    if (!g) { g = { category: c.category, items: [] }; grouped.push(g); }
    g.items.push(c);
  }

  return (
    <>
      <section className="page-head"><div className="container">
        <p className="eyebrow">Admission</p><h1>Admission form</h1>
        <p className="lead">No account needed. Complete the form and our staff will contact you.</p>
      </div></section>
      <section className="section"><div className="container">
        {errors._ && <p className="alert alert-error" role="alert">{errors._}</p>}
        {Object.keys(errors).some((k) => k !== '_') && !errors._ && <p className="alert alert-error" role="alert">Please correct the highlighted fields.</p>}
        <form id="apply-form" className="form" onSubmit={onSubmit} noValidate>
          <div className="sr" aria-hidden="true">
            <label>Leave this empty <input type="text" tabIndex="-1" autoComplete="off" value={values.website} onChange={(e) => update('website', e.target.value)} /></label>
          </div>

          <div className="field">
            <label htmlFor="full_name">Full name</label>
            <input type="text" id="full_name" required maxLength="150" autoComplete="name" value={values.fullName} onChange={(e) => update('fullName', e.target.value)} aria-invalid={!!errors.fullName} />
            {errors.fullName && <p className="field-error">{errors.fullName}</p>}
          </div>

          <div className="field">
            <label htmlFor="phone">Phone / WhatsApp number</label>
            <input type="tel" id="phone" required maxLength="20" autoComplete="tel" inputMode="tel" value={values.phone} onChange={(e) => update('phone', e.target.value)} aria-invalid={!!errors.phone} />
            {errors.phone && <p className="field-error">{errors.phone}</p>}
          </div>

          <div className="field">
            <label htmlFor="email">Email address</label>
            <input type="email" id="email" required maxLength="190" autoComplete="email" value={values.email} onChange={(e) => update('email', e.target.value)} aria-invalid={!!errors.email} />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <fieldset className="field" id="mode-group" aria-invalid={!!errors.mode}>
            <legend>Study mode</legend>
            <div className="radios">
              {['Physical', 'Online'].map((m) => (
                <label key={m}><input type="radio" name="mode" value={m} required checked={values.mode === m} onChange={() => update('mode', m)} /> {m}</label>
              ))}
            </div>
            {errors.mode && <p className="field-error">{errors.mode}</p>}
          </fieldset>

          <div className="field">
            <label htmlFor="course_id">Course or preparation service</label>
            <select id="course_id" required value={values.courseId} onChange={(e) => update('courseId', e.target.value)} aria-invalid={!!errors.courseId}>
              <option value="">Select…</option>
              {grouped.map((g) => (
                <optgroup key={g.category} label={g.category}>
                  {g.items.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </optgroup>
              ))}
            </select>
            {errors.courseId && <p className="field-error">{errors.courseId}</p>}
          </div>

          <div className="field">
            <label htmlFor="photo">Profile picture</label>
            <input ref={fileInputRef} type="file" id="photo" accept="image/jpeg,image/png,image/webp" required onChange={onPhotoChange} aria-describedby="photo-help" aria-invalid={!!errors.photo} />
            <small id="photo-help">JPG, PNG or WebP, up to 3 MB. Your picture is stored privately and is never published.</small>
            {photoPreview && <img className="photo-preview" alt="Preview of your selected picture" width="96" height="96" src={photoPreview} />}
            {errors.photo && <p className="field-error">{errors.photo}</p>}
          </div>

          <div className="field">
            <label className="check" htmlFor="consent">
              <input type="checkbox" id="consent" required checked={values.consent} onChange={(e) => update('consent', e.target.checked)} aria-invalid={!!errors.consent} />
              <span>I agree that IPES may use the information I submit to process my application and contact me. See the <Link to="/privacy">Privacy Notice</Link>.</span>
            </label>
            {errors.consent && <p className="field-error">{errors.consent}</p>}
          </div>

          <button className="btn btn-teal" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit application'}</button>
        </form>
      </div></section>
    </>
  );
}
