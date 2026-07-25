import { Check, CircleAlert } from 'lucide-react';
import { cx } from '../../utils';

export default function Callout({ children, tone = 'info' }) {
  return (
    <div className={cx('callout', tone)}>
      {tone === 'danger' ? <CircleAlert size={18} /> : <Check size={18} />}
      <span>{children}</span>
    </div>
  );
}
