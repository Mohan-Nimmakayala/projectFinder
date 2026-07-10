import { ArrowRight, CheckCircle, XCircle } from 'lucide-react';

const TRANSITIONS = {
  TEAM_FORMED: [{ status: 'IN_PROGRESS', label: 'Start work', icon: ArrowRight }],
  IN_PROGRESS: [
    { status: 'COMPLETED', label: 'Mark complete', icon: CheckCircle },
    { status: 'ABANDONED', label: 'Abandon', icon: XCircle },
  ],
};

export default function LifecycleControls({ project, onChange }) {
  const transitions = TRANSITIONS[project.status] || [];
  if (transitions.length === 0) return null;

  return (
    <div className="lifecycle-controls">
      {transitions.map((transition) => (
        <button
          key={transition.status}
          className={transition.status === 'ABANDONED' ? 'ghost danger-text' : 'secondary'}
          onClick={() => onChange(project.id, transition.status)}
        >
          <transition.icon size={16} />
          {transition.label}
        </button>
      ))}
    </div>
  );
}