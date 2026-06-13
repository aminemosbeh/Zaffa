import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import Spinner from './Spinner.jsx';

export default function Protected({ children, role }) {
  const { user, ready } = useAuth();
  if (!ready) return <div className="wrap section"><Spinner /></div>;
  if (!user) return <Navigate to="/connexion" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
