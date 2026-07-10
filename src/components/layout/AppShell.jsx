import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck } from 'lucide-react';
import * as api from '../../api';
import { cx, normalizeId, statusLabel, openSlots, initials } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import TopNav from './TopNav';
import BrowsePage from '../../pages/BrowsePage';
import AuthPage from '../../pages/AuthPage';
import ProjectDetailPage from '../../pages/ProjectDetailPage';
import ProfilePage from '../../pages/ProfilePage';
import PostProjectPage from '../../pages/PostProjectPage';
import ManageApplicationsPage from '../../pages/ManageApplicationsPage';
import WorkPage from '../../pages/WorkPage';
import AdminPage from '../../pages/AdminPage';
import PublicProfilePage from '../../pages/PublicProfilePage';
import ProtectedRoute from './ProtectedRoute';

export default function AppShell() {
  return (
    <div className="app-shell">
      <TopNav />
      <main>
        <Routes>
          <Route path="/" element={<BrowsePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="/profile" element={<ProtectedRoute><PublicProfilePage isOwnProfile /></ProtectedRoute>} />
          <Route path="/profile/edit" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/users/:userId" element={<ProtectedRoute><PublicProfilePage /></ProtectedRoute>} />
          <Route path="/projects/new" element={<ProtectedRoute><PostProjectPage /></ProtectedRoute>} />
          <Route path="/projects/:projectId/manage" element={<ProtectedRoute><ManageApplicationsPage /></ProtectedRoute>} />
          <Route path="/work" element={<ProtectedRoute><WorkPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}