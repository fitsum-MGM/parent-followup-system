import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import FloatingControls from './components/FloatingControls';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';
import PrincipalDashboard from './pages/PrincipalDashboard';
import DeptHeadDashboard from './pages/DeptHeadDashboard';
import LibrarianDashboard from './pages/LibrarianDashboard';
import RegistrarDashboard from './pages/RegistrarDashboard';
import './App.css';

const ROUTE_MAP = {
  ADMIN: '/admin',
  PRINCIPAL: '/principal',
  DEPARTMENT_HEAD: '/department-head',
  TEACHER: '/teacher',
  LIBRARIAN: '/librarian',
  REGISTRAR: '/registrar',
  PARENT: '/parent',
  STUDENT: '/student',
};

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROUTE_MAP[user.role] || '/login'} replace />;
}

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <FloatingControls />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Home />} />

        {/* Protected - Role-based dashboards */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/principal/*" element={
          <ProtectedRoute allowedRoles={['PRINCIPAL']}><PrincipalDashboard /></ProtectedRoute>
        } />
        <Route path="/department-head/*" element={
          <ProtectedRoute allowedRoles={['DEPARTMENT_HEAD']}><DeptHeadDashboard /></ProtectedRoute>
        } />
        <Route path="/teacher/*" element={
          <ProtectedRoute allowedRoles={['TEACHER']}><TeacherDashboard /></ProtectedRoute>
        } />
        <Route path="/librarian/*" element={
          <ProtectedRoute allowedRoles={['LIBRARIAN']}><LibrarianDashboard /></ProtectedRoute>
        } />
        <Route path="/registrar/*" element={
          <ProtectedRoute allowedRoles={['REGISTRAR', 'ADMIN']}><RegistrarDashboard /></ProtectedRoute>
        } />
        <Route path="/student/*" element={
          <ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>
        } />
        <Route path="/parent/*" element={
          <ProtectedRoute allowedRoles={['PARENT']}><ParentDashboard /></ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}

export default App;
