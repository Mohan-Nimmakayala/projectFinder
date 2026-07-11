import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, FolderKanban, UsersRound, MessageSquareText, ExternalLink } from 'lucide-react';
import * as api from '../api';
import { cx, normalizeId, statusLabel, openSlots, initials } from '../utils';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import HeaderBlock from '../components/ui/HeaderBlock';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import StatusBadge from '../components/ui/StatusBadge';
import { MetricCard } from '../components/ui/Metric';
import AdminList from '../components/project/AdminList';


export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsValue, skillList, categoryList, userList, projectList] = await Promise.all([
        api.adminStats().catch(() => null),
        api.adminSkills(),
        api.adminCategories(),
        api.adminUsers(),
        api.adminProjects(),
      ]);
      setStats(statsValue);
      setSkills(skillList);
      setCategories(categoryList);
      setUsers(userList);
      setProjects(projectList);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageFrame><LoadingBlock /></PageFrame>;

  const addSkill = async (event) => {
    event.preventDefault();
    if (!newSkill.trim()) return;
    try {
      await api.adminAddSkill(newSkill.trim());
      setNewSkill('');
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    if (!newCategory.trim()) return;
    try {
      await api.adminAddCategory(newCategory.trim());
      setNewCategory('');
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const handleSuspend = async (userId) => {
    setError('');
    try {
      await api.adminSuspendUser(userId);
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const handleRemoveProject = async (projectId) => {
    setError('');
    if (!window.confirm('Are you sure you want to remove this project? This action cannot be undone.')) return;
    try {
      await api.adminRemoveProject(projectId);
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <PageFrame>
      <HeaderBlock eyebrow="Admin console" title="Keep the marketplace tidy." text="Manage master lists, users, projects, and platform health." />
      {error && <Callout tone="danger">{error}</Callout>}
      <div className="dashboard-grid">
        <MetricCard icon={FolderKanban} label="Projects" value={stats?.totalProjects ?? projects.length} />
        <MetricCard icon={UsersRound} label="Students" value={stats?.totalStudents ?? users.length} />
        <MetricCard icon={MessageSquareText} label="Applications this week" value={stats?.applicationsThisWeek ?? '-'} />
        <MetricCard icon={Check} label="Active teams" value={stats?.activeTeams ?? '-'} />
      </div>

      <section className="admin-grid">
        <AdminList title="Skills" items={skills} value={newSkill} setValue={setNewSkill} onAdd={addSkill} onToggle={api.adminToggleSkill} reload={load} />
        <AdminList title="Categories" items={categories} value={newCategory} setValue={setNewCategory} onAdd={addCategory} onToggle={api.adminToggleCategory} reload={load} />
        <div className="panel admin-wide">
          <h2>Users</h2>
          <div className="table-list">
            {users.map((item) => (
              <div className="table-row" key={item.id}>
                <div>
                  <Link to={`/users/${item.id}`} className="table-link"><strong>{item.name}</strong></Link>
                  <span>{item.email}</span>
                </div>
                <span>{item.role}</span>
                <StatusBadge status={item.status} small />
                <button
                  className="ghost danger-text"
                  onClick={() => handleSuspend(item.id)}
                >
                  {item.status === 'SUSPENDED' ? 'Unsuspend' : 'Suspend'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel admin-wide">
          <h2>Projects</h2>
          <div className="table-list">
            {projects.map((item) => (
              <div className="table-row" key={item.id}>
                <div><strong>{item.title}</strong><span>{item.categoryName || item.domain || 'Project'}</span></div>
                <Link to={`/users/${item.creatorId}`} className="table-link">{item.creatorName || 'Lead'}</Link>
                <StatusBadge status={item.status} small />
                <button className="ghost" onClick={() => navigate(`/projects/${item.id}`)}><ExternalLink size={14} /> Open</button>
                <button className="ghost danger-text" onClick={() => handleRemoveProject(item.id)}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}