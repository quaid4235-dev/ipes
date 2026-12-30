import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';
import { useSettings } from '../context/SettingsContext.jsx';
import PostCard from '../components/PostCard.jsx';
import { getMediaUrl } from '../utils/media.js';

function initials(name) {
  const cleaned = String(name).replace(/\b(Dr|Prof)\.?\s+/gi, '').replace(/\(.*?\)/g, '');
  const parts = cleaned.trim().split(/\s+/);
  return ((parts[0] || '')[0] + (parts[parts.length - 1] || '')[0]).toUpperCase();
}

const CARDS = [
  { slug: 'english', name: 'English Courses', text: 'Spoken English, grammar, conversation and English for the office and professionals.', photo: 'https://images.pexels.com/photos/6550408/pexels-photo-6550408.jpeg?auto=compress&w=1280&h=800&fit=crop', tint: 'c-blue', glyph: 'Aa', alt: 'Open English dictionary and notebook on a study desk' },
  { slug: 'safety', name: 'Safety Courses', text: 'Workplace safety training: NEBOSH, OSHA and IOSH. Details confirmed by IPES.', photo: 'https://images.pexels.com/photos/8487720/pexels-photo-8487720.jpeg?auto=compress&w=1280&h=800&fit=crop', tint: 'c-sand', glyph: '!', alt: 'Hard hat, safety gloves, glasses and high-visibility vest' },
  { slug: 'computer-it', name: 'Computer & IT Courses', text: 'Computer skills, MS Office, design, programming, web, video and digital skills.', photo: 'https://images.pexels.com/photos/574073/pexels-photo-574073.jpeg?auto=compress&w=1280&h=800&fit=crop', tint: 'c-mint', glyph: '</>', alt: 'Laptop showing programming code beside a notebook' },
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
            <span className="tag">✦ Physical &amp; Online Classes · Peshawar</span>
            <h1>Build Skills.<br />Speak with <em>Confidence.</em><br />Shape Your Future.</h1>
            <p className="lead">English, professional skills and test preparation in Peshawar — practical classes designed around your goals, in person or online.</p>
            <div className="btns">
              <Link className="btn btn-teal" to="/courses">Explore Courses <span aria-hidden="true">→</span></Link>
              <Link className="btn btn-outline-navy" to="/apply">Apply Now</Link>
            </div>
            <ul className="hero-points">
              <li>English &amp; communication</li>
              <li>Safety &amp; IT skills</li>
              <li>Study-abroad preparation</li>
            </ul>
          </div>
          <figure className="hero-img">
            <img src="https://images.pexels.com/photos/6281998/pexels-photo-6281998.jpeg?auto=compress&w=1600&h=1120&fit=crop" width="800" height="560" fetchpriority="high" alt="Three students in hijabs holding books and smiling at their institute" />
          </figure>
        </div>
      </section>

      <section className="section tight">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Explore IPES</p>
            <h2>Choose the path that fits your future</h2>
            <p>Three focused areas, one goal: skills you can actually use.</p>
          </div>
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
                  <img src={c.photo} width="600" height="400" loading="lazy" alt={c.alt} />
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
                  ? <img className="avatar" src={getMediaUrl(i.photoPath)} width="104" height="104" loading="lazy" alt={`Portrait of ${i.name}`} />
                  : <div className="avatar avatar-ph" role="img" aria-label={`Photo of ${i.name} to be added`}>{initials(i.name)}</div>}
                <div><strong>{i.name}</strong><br /><span className="role">{i.role}</span></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section why">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Why IPES</p>
            <h2>Learning that moves you forward</h2>
          </div>
          <div className="grid g3">
            <article className="card why-card"><span className="why-num">01</span><h3>Practical, not just theoretical</h3><p>Classes focus on speaking, workplace communication and real tasks — so progress shows up in daily life.</p></article>
            <article className="card why-card"><span className="why-num">02</span><h3>Physical &amp; online</h3><p>Join in Peshawar or learn from anywhere. Choose the mode that fits your schedule when you apply.</p></article>
            <article className="card why-card"><span className="why-num">03</span><h3>Verifiable certificates</h3><p>IPES certificates can be checked online with a verification code, giving employers a simple way to confirm them.</p></article>
          </div>
          <div className="cta-band">
            <div><h2>Ready to start?</h2><p>Tell us which course you are interested in and our staff will contact you.</p></div>
            <Link className="btn btn-gold" to="/apply">Apply Now <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head"><p className="eyebrow">News &amp; notices</p><h2>Latest Updates</h2></div>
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
