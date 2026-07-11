import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import BrowsePage from './pages/BrowsePage';
import AuthPage from './pages/AuthPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProfilePage from './pages/ProfilePage';
import PostProjectPage from './pages/PostProjectPage';
import ManageApplicationsPage from './pages/ManageApplicationsPage';
import WorkPage from './pages/WorkPage';
import AdminPage from './pages/AdminPage';
import PublicProfilePage from './pages/PublicProfilePage';
import ProtectedRoute from './components/layout/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<AppShell />}>
          <Route index element={<BrowsePage />} />
          <Route path="login" element={<AuthPage mode="login" />} />
          <Route path="register" element={<AuthPage mode="register" />} />
          <Route path="projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="profile" element={<ProtectedRoute><PublicProfilePage isOwnProfile /></ProtectedRoute>} />
          <Route path="profile/edit" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="users/:userId" element={<ProtectedRoute><PublicProfilePage /></ProtectedRoute>} />
          <Route path="projects/new" element={<ProtectedRoute><PostProjectPage /></ProtectedRoute>} />
          <Route path="projects/:projectId/manage" element={<ProtectedRoute><ManageApplicationsPage /></ProtectedRoute>} />
          <Route path="work" element={<ProtectedRoute><WorkPage /></ProtectedRoute>} />
          <Route path="admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
