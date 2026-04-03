import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Wraps a route and redirects to /login if the user is not authenticated.
 * Optionally accepts `allowedRoles` to guard role access.
 */
export default function ProtectedRoute({ children, allowedRoles }) {
    const { user, loading } = useAuth();

    if (loading) return <div className="flex h-screen items-center justify-center text-lg">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Map user's role to their correct dashboard to redirect them away
        const routeMap = {
            ADMIN: '/admin',
            PRINCIPAL: '/principal',
            DEPARTMENT_HEAD: '/department-head',
            TEACHER: '/teacher',
            LIBRARIAN: '/librarian',
            PARENT: '/parent',
            STUDENT: '/student'
        };
        return <Navigate to={routeMap[user.role] || '/login'} replace />;
    }

    return children;
}
