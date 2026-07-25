import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck, Send, ClipboardList } from 'lucide-react';
import * as api from '../api';
import { cx, normalizeId, statusLabel, openSlots, initials } from '../utils';
import { useAuth } from '../context/AuthContext';
import PageFrame from '../components/ui/PageFrame';
import Callout from '../components/ui/Callout';
import LoadingBlock from '../components/ui/LoadingBlock';
import StatusBadge from '../components/ui/StatusBadge';
import Modal from '../components/ui/Modal';


export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user, isAuthed } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [createdIds, setCreatedIds] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [applyRole, setApplyRole] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Delete confirmation state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const detail = await api.getProject(projectId);
      setProject(detail);
      if (isAuthed) {
        const [created, apps] = await Promise.all([
          api.listCreatedProjects().catch(() => []),
          api.listMyApplications().catch(() => []),
        ]);
        setCreatedIds(created.map((item) => normalizeId(item.id)));
        setMyApplications(apps);
      }
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId, isAuthed]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageFrame><LoadingBlock /></PageFrame>;
  if (error) return <PageFrame><Callout tone="danger">{error}</Callout></PageFrame>;
  if (!project) return null;

  const isCreator = createdIds.includes(normalizeId(project.id)) || project.creatorName === user?.name;
  const isMember = (project.teamMembers || []).some((member) => member.name === user?.name);
  const canApply = isAuthed && !isCreator && !isMember && project.status === 'OPEN';
  const appliedRoleIds = myApplications
    .filter((item) => normalizeId(item.projectId) === normalizeId(project.id) && ['PENDING', 'ACCEPTED'].includes(item.status))
    .map((item) => normalizeId(item.roleId));

  const submitApplication = async () => {
    if (!applyRole) return;
    if (!coverNote.trim()) {
      setError('Write a short cover note before applying.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api.applyToRole(applyRole.id, coverNote.trim());
      setNotice('Application submitted.');
      setApplyRole(null);
      setCoverNote('');
      await load();
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async () => {
    if (deleteConfirmText !== 'DELETE') return;
    setDeleting(true);
    setError('');
    try {
      await api.deleteProject(project.id);
      navigate('/', { replace: true });
    } catch (err) {
      setError(api.errorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <PageFrame narrow>
      <Link className="back-link" to="/"><ArrowLeft size={16} /> Browse projects</Link>
      {notice && <Callout tone="success">{notice}</Callout>}
      {error && <Callout tone="danger">{error}</Callout>}

      <section className="detail-head">
        <div>
          <span className="domain-chip">{project.domain}</span>
          <h1>{project.title}</h1>
          <p>Led by {project.creatorName}</p>
        </div>
        <div className="head-actions">
          <StatusBadge status={project.status} />
          {isCreator && <Link className="secondary" to={`/projects/${project.id}/manage`}><ClipboardList size={17} /> Applications</Link>}
          {isCreator && (
            <button className="ghost danger-text" onClick={() => setShowDeleteModal(true)}>
              <Trash2 size={16} /> Delete Project
            </button>
          )}
        </div>
      </section>

      <section className="detail-layout">
        <div className="panel main-panel">
          <h2>Project Brief</h2>
          <p className="project-description">{project.description}</p>
          <h2>Open Roles</h2>
          <div className="role-list">
            {(project.roles || []).map((role) => {
              const slots = openSlots(role);
              const alreadyApplied = appliedRoleIds.includes(normalizeId(role.id));
              return (
                <div className="role-card" key={role.id}>
                  <div className="role-head">
                    <div>
                      <h3>{role.roleName}</h3>
                      <p>{role.description || 'No role description provided yet.'}</p>
                    </div>
                    <span className={cx('slot-pill', slots === 0 && 'filled')}>{slots}/{role.totalSlots} open</span>
                  </div>
                  <div className="chip-row">
                    {(role.requiredSkills || []).length > 0 ? role.requiredSkills.map((skill) => (
                      <span className="skill-chip" key={skill}>{skill}</span>
                    )) : <span className="muted">Skills were not attached to this role.</span>}
                  </div>
                  {canApply && slots > 0 && !alreadyApplied && (
                    <button className="primary role-apply" onClick={() => setApplyRole(role)}><Send size={16} /> Apply</button>
                  )}
                  {alreadyApplied && <span className="inline-note success"><Check size={15} /> Already applied</span>}
                </div>
              );
            })}
          </div>
        </div>

        <aside className="panel side-panel">
          <h2>Team</h2>
          <div className="lead-row">
            <span className="avatar">{initials(project.creatorName)}</span>
            <div><strong>{project.creatorName}</strong><small>Project Lead</small></div>
          </div>
          {(project.teamMembers || []).length === 0 ? (
            <p className="muted">No accepted teammates yet.</p>
          ) : (
            <div className="member-list">
              {project.teamMembers.map((member, index) => (
                <div className="lead-row" key={`${member.name}-${index}`}>
                  <span className="avatar quiet">{initials(member.name)}</span>
                  <div><strong>{member.name}</strong><small>{member.roleName}</small></div>
                </div>
              ))}
            </div>
          )}
          {!isAuthed && <Link className="primary full" to="/login">Log in to apply</Link>}
          {isAuthed && !user.profileComplete && user.role !== 'ADMIN' && <Link className="secondary full" to="/profile">Complete profile</Link>}
        </aside>
      </section>

      {applyRole && (
        <Modal title={`Apply for ${applyRole.roleName}`} onClose={() => setApplyRole(null)}>
          <p className="muted">Tell the project lead why you fit this role.</p>
          <textarea
            className="input textarea"
            value={coverNote}
            onChange={(event) => setCoverNote(event.target.value)}
            rows={6}
            placeholder="I can contribute because..."
          />
          <div className="modal-actions">
            <button className="ghost" onClick={() => setApplyRole(null)}>Cancel</button>
            <button className="primary" disabled={busy} onClick={submitApplication}>
              {busy ? <Loader2 className="spin" size={16} /> : <Send size={16} />} Submit
            </button>
          </div>
        </Modal>
      )}

      {showDeleteModal && (
        <Modal title="Delete Project" onClose={() => { setShowDeleteModal(false); setDeleteConfirmText(''); }}>
          <p className="muted" style={{ marginBottom: '0.75rem' }}>
            This action is <strong>permanent</strong> and cannot be undone. All roles, applications, and team members associated with this project will be removed.
          </p>
          <p style={{ marginBottom: '0.75rem' }}>
            Type <strong>DELETE</strong> below to confirm:
          </p>
          <input
            className="input"
            value={deleteConfirmText}
            onChange={(event) => setDeleteConfirmText(event.target.value)}
            placeholder="Type DELETE to confirm"
            autoFocus
          />
          <div className="modal-actions">
            <button className="ghost" onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(''); }}>Cancel</button>
            <button
              className="primary danger"
              disabled={deleteConfirmText !== 'DELETE' || deleting}
              onClick={handleDeleteProject}
            >
              {deleting ? <Loader2 className="spin" size={16} /> : <Trash2 size={16} />} Delete Project
            </button>
          </div>
        </Modal>
      )}
    </PageFrame>
  );
}