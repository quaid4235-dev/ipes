import { Link } from 'react-router-dom';

export default function About() {
  return (
    <>
      <section className="page-head"><div className="container"><p className="eyebrow">About us</p><h1>About IPES</h1></div></section>
      <section className="section"><div className="container article">
        <p className="lead">The Institute for Professional English Studies (IPES), Peshawar, offers English language learning, professional development, safety training, and computer and IT courses. Through physical and online classes, we help learners develop practical skills for education, employment, and everyday communication. We also provide English proficiency test preparation and university interview preparation.</p>
        <h2 className="mt">Our mission</h2>
        <p>To help learners build confidence, strengthen communication, and develop practical skills that support their academic and professional goals.</p>
        <blockquote className="note"><strong>Build Skills. Speak with Confidence. Shape Your Future.</strong></blockquote>
        <div className="btns">
          <Link className="btn btn-teal" to="/courses">Explore Courses</Link>
          <Link className="btn btn-outline-navy" to="/instructors">Meet the instructors</Link>
        </div>
      </div></section>
    </>
  );
}
