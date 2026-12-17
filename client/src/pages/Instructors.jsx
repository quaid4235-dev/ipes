import { useEffect, useState } from 'react';
import api from '../api/client.js';
import InstructorCard from '../components/InstructorCard.jsx';

export default function Instructors() {
  const [list, setList] = useState(null);

  useEffect(() => { api.get('/instructors').then((d) => setList(d.instructors)).catch(() => setList([])); }, []);

  return (
    <>
      <section className="page-head"><div className="container"><p className="eyebrow">Our team</p><h1>Instructors</h1></div></section>
      <section className="section"><div className="container">
        {list === null ? <p>Loading…</p> : list.length ? (
          <div className="grid g2">{list.map((i) => <InstructorCard key={i._id} instructor={i} />)}</div>
        ) : (
          <div className="empty"><p>Instructor profiles will appear here soon.</p></div>
        )}
      </div></section>
    </>
  );
}
