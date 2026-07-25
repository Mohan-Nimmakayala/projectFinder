import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, BriefcaseBusiness, UsersRound, MessageSquareText, FolderKanban, ClipboardList, BookOpen } from 'lucide-react';
import * as api from '../api';
import { cx, normalizeId, statusLabel, openSlots, initials } from '../utils';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import HeaderBlock from '../components/ui/HeaderBlock';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import EmptyState from '../components/ui/EmptyState';
import StatusBadge from '../components/ui/StatusBadge';
import { MetricCard } from '../components/ui/Metric';
import ProjectCard from '../components/project/ProjectCard';
import LifecycleControls from '../components/project/LifecycleControls';


export default function WorkPage() {
  const [created, setCreated] = useState([]);
  const [joined, setJoined] = useState([]);
  const [applications, setApplications] = useState([]);
  const [details, setDetails] = useState([]);
  const [pendingReviews, setPendingReviews] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [createdList, joinedList, appList] = await Promise.all([
        api.listCreatedProjects(),
        api.listJoinedProjects(),
        api.listMyApplications(),
      ]);
      setCreated(createdList);
      setJoined(joinedList);
      setApplications(appList);
      
      const rich = await Promise.all(createdList.slice(0, 6).map((project) => api.getProject(project.id).catch(() => null)));
      setDetails(rich.filter(Boolean));

      // Fetch pending application counts for the creator's projects
      const reviewsData = await Promise.all(createdList.slice(0, 6).map(async (project) => {
        try {
          const apps = await api.listProjectApplications(project.id);
          const pendingCount = apps.filter(a => a.status === 'PENDING').length;
          return { id: project.id, count: pendingCount };
        } catch {
          return { id: project.id, count: 0 };
        }
      }));
      
      const reviewsMap = {};
      reviewsData.forEach(r => { reviewsMap[r.id] = r.count; });
      setPendingReviews(reviewsMap);
      
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (projectId, status) => {
    await api.updateProjectStatus(projectId, status);
    await load();
  };

  const withdraw = async (applicationId) => {
    await api.withdrawApplication(applicationId);
    await load();
  };

  if (loading) return <PageFrame><LoadingBlock /></PageFrame>;

  return (
    <PageFrame>
      <HeaderBlock eyebrow="My work" title="Projects, teams, and applications in one place." text="Use this dashboard to review your own posted teams and the roles you have applied for." />
      {error && <Callout tone="danger">{error}</Callout>}
      <div className="dashboard-grid">
        <MetricCard icon={BriefcaseBusiness} label="Created" value={created.length} />
        <MetricCard icon={UsersRound} label="Joined" value={joined.length} />
        <MetricCard icon={MessageSquareText} label="Applied roles" value={applications.length} />
      </div>

      <section className="work-layout">
        <div className="panel">
          <div className="section-head"><h2>Created Projects</h2><Link className="secondary" to="/projects/new"><Plus size={16} /> New</Link></div>
          {created.length === 0 ? <EmptyState icon={FolderKanban} title="Nothing posted yet" text="Create a project and invite teammates." /> : (
            <div className="stack">
              {created.map((project) => {
                const detail = details.find((item) => normalizeId(item.id) === normalizeId(project.id));
                const pending = pendingReviews[project.id] || 0;
                return (
                  <div className="work-row" key={project.id}>
                    <ProjectCard project={project} compact />
                    <div className="row-actions">
                      <Link className="secondary" to={`/projects/${project.id}/manage`}>
                        <ClipboardList size={16} /> Review
                        {pending > 0 && <span className="notification-badge">{pending}</span>}
                      </Link>
                      {detail && <LifecycleControls project={detail} onChange={changeStatus} />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <h2>Roles I've Applied For</h2>
          {applications.length === 0 ? <EmptyState icon={BookOpen} title="No applications yet" text="Browse open roles and send a cover note." /> : (
            <div className="application-list">
              {applications.map((application) => (
                <div className="application-item" key={application.id}>
                  <div>
                    <strong>{application.project?.title || 'Project'}</strong>
                    <span>{application.roleName}</span>
                  </div>
                  <StatusBadge status={application.status} small />
                  {application.status === 'PENDING' && <button className="ghost danger-text" onClick={() => withdraw(application.id)}>Withdraw</button>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <h2>Joined Teams</h2>
          {joined.length === 0 ? <EmptyState icon={UsersRound} title="No joined teams" text="Accepted projects will show up here." /> : (
            <div className="stack">{joined.map((project) => <ProjectCard project={project} compact key={project.id} />)}</div>
          )}
        </div>
      </section>
    </PageFrame>
  );
}