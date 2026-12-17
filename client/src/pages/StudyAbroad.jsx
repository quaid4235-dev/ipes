import { useEffect, useState } from 'react';
import api from '../api/client.js';
import CourseCard from '../components/CourseCard.jsx';

export default function StudyAbroad() {
  const [tests, setTests] = useState([]);
  const [cred, setCred] = useState(null);

  useEffect(() => {
    api.get('/courses?category=study-abroad').then((d) => {
      setTests(d.courses.filter((c) => c.slug !== 'credibility-interview-preparation'));
      setCred(d.courses.find((c) => c.slug === 'credibility-interview-preparation') || null);
    }).catch(() => {});
  }, []);

  return (
    <>
      <section className="page-head"><div className="container">
        <p className="eyebrow">STUDY ABROAD</p><h1>TESTS WE PREPARE</h1>
        <p className="lead">Physical and online preparation classes for English proficiency tests and university requirements.</p>
      </div></section>
      <section className="section"><div className="container">
        <p className="note">IPES provides preparation classes. IPES is not presented as an official testing centre or authorised test partner, and we do not promise admissions, visas or test results.</p>
        <div className="grid g3 mt">{tests.map((c) => <CourseCard key={c._id} course={c} />)}</div>
        {cred && (
          <>
            <h2 className="mt">Interview preparation</h2>
            <div className="grid g3"><CourseCard course={cred} /></div>
          </>
        )}
        <p className="note">For fees, course duration, and class timings, enquire on WhatsApp.</p>
      </div></section>
    </>
  );
}
