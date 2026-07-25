import { cx, statusLabel } from '../../utils';

export default function StatusBadge({ status, small = false }) {
  return (
    <span className={cx('status-badge', small && 'small', String(status || '').toLowerCase())}>
      {statusLabel(status || 'Open')}
    </span>
  );
}
