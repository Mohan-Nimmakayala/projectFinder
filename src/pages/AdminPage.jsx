import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, FolderKanban, UsersRound, MessageSquareText } from 'lucide-react';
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
    await api.adminAddSkill(newSkill.trim());
    setNewSkill('');
    await load();
  };

  const addCategory = async (event) => {
    event.preventDefault();
    if (!newCategory.trim()) return;
    await api.adminAddCategory(newCategory.trim());
    setNewCategory('');
    await load();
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
                <div><strong>{item.name}</strong><span>{item.email}</span></div>
                <span>{item.role}</span>
                <StatusBadge status={item.status} small />
                <button className="ghost danger-text" onClick={async () => { await api.adminSuspendUser(item.id); await load(); }}>Suspend</button>
              </div>
            ))}
          </div>
        </div>
        <div className="panel admin-wide">
          <h2>Projects</h2>
          <div className="table-list">
            {projects.map((item) => (
              <div className="table-row" key={item.id}>
                <div><strong>{item.title}</strong><span>{item.category?.name || item.domain || 'Project'}</span></div>
                <span>{item.creator?.name || item.creatorName || 'Lead'}</span>
                <StatusBadge status={item.status} small />
                <button className="ghost danger-text" onClick={async () => { await api.adminRemoveProject(item.id); await load(); }}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageFrame>
  );
}