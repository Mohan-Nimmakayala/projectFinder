import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, ClipboardList, Github, Link2 as LinkIcon } from 'lucide-react';
import * as api from '../api';
import { cx, normalizeId, statusLabel, openSlots, initials, groupBy } from '../utils';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import HeaderBlock from '../components/ui/HeaderBlock';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import EmptyState from '../components/ui/EmptyState';
import StatusBadge from '../components/ui/StatusBadge';


export default function ManageApplicationsPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [detail, appList] = await Promise.all([
        api.getProject(projectId),
        api.listProjectApplications(projectId),
      ]);
      setProject(detail);
      setApplications(appList);
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (applicationId, status) => {
    await api.reviewApplication(applicationId, status);
    await load();
  };

  if (loading) return <PageFrame><LoadingBlock /></PageFrame>;

  const grouped = groupBy(applications, (item) => item.roleName || 'Role');

  return (
    <PageFrame>
      <Link className="back-link" to={`/projects/${projectId}`}><ArrowLeft size={16} /> Project detail</Link>
      <HeaderBlock eyebrow="Application review" title={project?.title || 'Project applications'} text="Compare applicants by role, profile, skills, and cover note." />
      {error && <Callout tone="danger">{error}</Callout>}
      {applications.length === 0 ? <EmptyState icon={ClipboardList} title="No applications yet" text="Pending applications will appear grouped by role." /> : (
        <div className="review-grid">
          {Object.entries(grouped).map(([roleName, list]) => (
            <section className="panel" key={roleName}>
              <div className="section-head"><h2>{roleName}</h2><span className="slot-count">{list.length} applicants</span></div>
              <div className="applicant-list">
                {list.map((application) => (
                  <article className="applicant-card" key={application.applicationId}>
                    <div className="applicant-head">
                      <span className="avatar">{initials(application.applicant?.name)}</span>
                      <div>
                        <strong><Link to={`/users/${application.applicant?.userId}`}>{application.applicant?.name}</Link></strong>
                        <small>{application.applicant?.college || 'College not listed'}</small>
                      </div>
                      <StatusBadge status={application.status} small />
                    </div>
                    <p>{application.coverNote || 'No cover note provided.'}</p>
                    <div className="chip-row">
                      {(application.applicant?.skills || []).map((skill) => <span className="skill-chip" key={skill}>{skill}</span>)}
                    </div>
                    <div className="profile-links">
                      {application.applicant?.githubUrl && <a href={application.applicant.githubUrl} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>}
                      {application.applicant?.linkedinUrl && <a href={application.applicant.linkedinUrl} target="_blank" rel="noreferrer"><LinkIcon size={15} /> LinkedIn</a>}
                    </div>
                    {application.status === 'PENDING' && (
                      <div className="modal-actions">
                        <button className="secondary success-button" onClick={() => review(application.applicationId, 'ACCEPTED')}><Check size={16} /> Accept</button>
                        <button className="ghost danger-text" onClick={() => review(application.applicationId, 'REJECTED')}><X size={16} /> Reject</button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </PageFrame>
  );
}