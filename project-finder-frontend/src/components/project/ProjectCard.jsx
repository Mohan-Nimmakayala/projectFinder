import { Link } from 'react-router-dom';
import { CircleDot } from 'lucide-react';
import { cx } from '../../utils';

export default function ProjectCard({ project, compact = false }) {
  const slots = (project.requiredRoles || []).reduce((sum, role) => sum + Number(role.openSlots || 0), 0);

  return (
    <Link to={`/projects/${project.id}`} className={cx('project-card', compact && 'compact')}>
      <div className="card-topline">
        <span className="domain-chip">{project.domain || project.category?.name || 'Project'}</span>
        <span className="slot-count">{slots} slots</span>
      </div>
      <h2>{project.title}</h2>
      <p>By {project.creatorName || project.creator?.name || 'Project lead'}</p>
      <div className="role-stack">
        {(project.requiredRoles || project.roles || []).slice(0, 4).map((role, index) => (
          <span key={`${role.roleName || role.name}-${index}`}>
            <CircleDot size={12} />
            {role.roleName || role.name}
            {role.openSlots != null && <em>{role.openSlots} open</em>}
          </span>
        ))}
      </div>
    </Link>
  );
}
