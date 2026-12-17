import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="section"><div className="container">
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or may have moved.</p>
      <Link className="btn btn-teal" to="/">Back to home</Link>
    </div></section>
  );
}
