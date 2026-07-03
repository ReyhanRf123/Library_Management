import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './components/layout/MainLayout';
import MemberLayout from './components/layout/MemberLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BooksPage from './pages/BooksPage';
import MembersPage from './pages/MembersPage';
import BorrowPage from './pages/BorrowPage';
import ReturnPage from './pages/ReturnPage';
import ReportsPage from './pages/ReportsPage';
import MemberDashboardPage from './pages/MemberDashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import MemberBrowseBooksPage from './pages/MemberBrowseBooksPage';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-secondary-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'member' ? '/member' : '/'} replace />;
  }
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'member' ? '/member' : '/'} replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* Admin/Staff routes */}
            <Route
              path="/"
              element={
                <PrivateRoute allowedRoles={['admin', 'staff']}>
                  <MainLayout />
                </PrivateRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="books" element={<BooksPage />} />
              <Route path="members" element={<MembersPage />} />
              <Route path="borrow" element={<BorrowPage />} />
              <Route path="return" element={<ReturnPage />} />
              <Route path="reports" element={<ReportsPage />} />
            </Route>

            {/* Member routes */}
            <Route
              path="/member"
              element={
                <PrivateRoute allowedRoles={['member']}>
                  <MemberLayout />
                </PrivateRoute>
              }
            >
              <Route index element={<MemberDashboardPage />} />
              <Route path="books" element={<MemberBrowseBooksPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}