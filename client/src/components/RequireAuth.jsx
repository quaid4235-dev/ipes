import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RequireAuth() {
  const { loggedIn } = useAuth();
  if (loggedIn === null) return <p className="container">Loading…</p>;
  if (!loggedIn) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
