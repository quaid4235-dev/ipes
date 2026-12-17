import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useSettings } from '../context/SettingsContext.jsx';
import PostCard from '../components/PostCard.jsx';

function initials(name) {
  const cleaned = String(name).replace(/\b(Dr|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '');
  const parts = cleaned.trim().split(/\s+/);
  return ((parts[0] || '')[0] + (parts[parts.length - 1] || '')[0]).toUpperCase();
}

const CARDS = [
  { slug: 'english', name: 'English Courses', text: 'Spoken English, grammar, conversation and English for the office and professionals.', photo: 'english-course.jpg', tint: 'c-blue', glyph: 'Aa', alt: 'Students learning together in a classroom' },
  { slug: 'safety', name: 'Safety Courses', text: 'Workplace safety training: NEBOSH, OSHA and IOSH. Details confirmed by IPES.', photo: 'safety-course.jpg', tint: 'c-sand', glyph: '!', alt: 'Safety worker at an industrial work site' },
  { slug: 'computer-it', name: 'Computer & IT Courses', text: 'Computer skills, MS Office, design, programming, web, video and digital skills.', photo: 'computer-course.jpg', tint: 'c-mint', glyph: '</>', alt: 'Laptop with a computer application on screen' },
];
const SHORT_NAMES = { 'University Internal English Tests': 'University Tests', 'Duolingo English Test': 'Duolingo' };

export default function Home() {
  const { whatsappLink } = useSettings();
  const [instructors, setInstructors] = useState([]);
  const [tests, setTests] = useState([]);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api.get('/instructors?featured=1&limit=4').then((d) => setInstructors(d.instructors)).catch(() => {});
    api.get('/courses?category=study-abroad').then((d) => setTests(d.courses.filter((c) => c.slug !== 'credibility-interview-preparation'))).catch(() => {});
    api.get('/posts?page=1').then((d) => setPosts(d.posts.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero-light">
        <div className="container hero-grid">
          <div>
            <span className="tag">Physical &amp; Online Classes</span>
            <h1>Build Skills. Speak with Confidence. Shape Your Future.</h1>
            <p className="lead">English, professional skills and test preparation in Peshawar.</p>
            <div className="btns">
              <Link className="btn btn-teal" to="/courses">Explore Courses <span aria-hidden="true">→</span></Link>
              <Link className="btn btn-outline-navy" to="/apply">Apply Now</Link>
            </div>
          </div>
          <figure className="hero-img">
            <img src="/assets/img/photos/hero.jpg" width="800" height="560" fetchpriority="high" alt="Two adult students writing in notebooks at desks in a bright classroom" />
          </figure>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="cat-grid">
            {CARDS.map((c) => (
              <article key={c.slug} className={`cat-card ${c.tint}`}>
                <div className="cat-body">
                  <span className="icon-c" aria-hidden="true">{c.glyph}</span>
                  <h2><Link to={`/courses?cat=${c.slug}`}>{c.name}</Link></h2>
                  <p>{c.text}</p>
                  <div className="chip-row"><span className="chip">Physical Classes</span><span className="chip">Online Classes</span></div>
                  <a className="wa-link" href={`${whatsappLink}`} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp <span aria-hidden="true">→</span></a>
                </div>
                <div className="cat-media">
                  <img src={`/assets/img/photos/${c.photo}`} width="600" height="400" loading="lazy" alt={c.alt} />
                </div>
              </article>
            ))}
          </div>
          <p className="note mt">For fees, course duration, and class timings, enquire on WhatsApp.</p>
        </div>
      </section>

      <section className="strip">
        <div className="container strip-grid">
          <div className="strip-title">
            <img src="/assets/img/illustrations/studyabroad.svg" width="56" height="56" alt="" />
            <div><h2>Study Abroad</h2><p>Credibility Interview Preparation.</p></div>
          </div>
          <div>
            <p className="eyebrow">Tests we prepare</p>
            <ul className="pills">
              {tests.map((t) => (
                <li key={t._id}><Link to={`/courses/${t.slug}`}>{SHORT_NAMES[t.name] || t.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container instr-row">
          <div>
            <h2>Meet Our Instructors</h2>
            <p>Learn from the educators teaching at IPES.</p>
            <Link className="btn btn-outline-navy btn-sm" to="/instructors">Learn More About Our Instructors <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="instr-list">
            {instructors.map((i) => (
              <li key={i._id}>
                {i.photoPath
                  ? <img className="avatar" src={`/${i.photoPath}`} width="104" height="104" loading="lazy" alt={`Portrait of ${i.name}`} />
                  : <div className="avatar avatar-ph" role="img" aria-label={`Photo of ${i.name} to be added`}>{initials(i.name)}</div>}
                <div><strong>{i.name}</strong><br /><span className="role">{i.role}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <h2>Latest Updates</h2>
          {posts.length > 0 ? (
            <>
              <div className="grid g3">{posts.map((p) => <PostCard key={p._id} post={p} />)}</div>
              <div className="btns"><Link className="btn btn-outline-navy btn-sm" to="/updates">All updates</Link></div>
            </>
          ) : (
            <div className="empty"><p><strong>No updates yet.</strong></p><p>Notices and news from IPES will appear here once published.</p></div>
          )}
        </div>
      </section>
    </>
  );
}
