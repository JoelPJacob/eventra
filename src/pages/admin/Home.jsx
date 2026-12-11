import { Navigate } from 'react-router-dom';
import { useAuth } from '../../store/AuthContext';
import { LINKS } from '../../layouts/AdminLayout';
import { ADMIN } from '../../config';

/** Admin landing page: the dashboard if allowed, otherwise the first section this admin can open. */
export default function AdminHome({ dashboard }) {
  const { can } = useAuth();
  if (can('dashboard')) return dashboard;
  const first = LINKS.find((l) => l.perm !== 'dashboard' && can(l.perm));
  return <Navigate to={first ? first.to : `${ADMIN}/account`} replace />;
}
