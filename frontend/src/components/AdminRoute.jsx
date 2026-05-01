import { Navigate, Outlet } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    toast.error('Admin access only');
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
