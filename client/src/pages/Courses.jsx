import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client.js';
import CourseCard from '../components/CourseCard.jsx';

export default function Courses() {
  const [params] = useSearchParams();
  const sel = params.get('cat') || '';
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get(`/courses${sel ? `?category=${sel}` : ''}`)])
      .then(([catData, courseData]) => {
        setCategories(catData.categories.filter((c) => c.slug !== 'study-abroad'));
        setCourses(courseData.courses);
      })
      .finally(() => setLoading(false));
  }, [sel]);

  const grouped = categories
    .filter((c) => !sel || c.slug === sel)
    .map((c) => ({ ...c, items: courses.filter((co) => co.category?.slug === c.slug) }))
    .filter((c) => c.items.length > 0);

  return (
    <>
      <section className="page-head"><div className="container">
        <p className="eyebrow">Courses</p><h1>Our courses</h1>
        <p className="lead">Every course is available in both Physical and Online study modes.</p>
        <nav className="chips" aria-label="Filter courses by category">
          <Link to="/courses" aria-current={sel === '' ? 'true' : undefined}>All</Link>
          {categories.map((c) => (
            <Link key={c.slug} to={`/courses?cat=${c.slug}`} aria-current={sel === c.slug ? 'true' : undefined}>{c.name}</Link>
          ))}
          <Link to="/study-abroad">Study Abroad</Link>
        </nav>
      </div></section>
      <section className="section"><div className="container">
        <p className="note">For fees, course duration, and class timings, enquire on WhatsApp.</p>
        {!loading && grouped.length === 0 && <div className="empty mt"><p>No courses found in this category.</p></div>}
        {grouped.map((c) => (
          <div key={c.slug}>
            <h2 className="mt" id={c.slug}>{c.name}</h2>
            {c.slug === 'safety' && <p>Exact qualification titles and provider authorisations will be confirmed by IPES. Please enquire on WhatsApp for details.</p>}
            <div className="grid g3 mt">
              {c.items.map((course) => <CourseCard key={course._id} course={course} />)}
            </div>
          </div>
        ))}
      </div></section>
    </>
  );
}
