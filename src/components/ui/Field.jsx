import { cx } from '../../utils';

export default function Field({ label, children, wide = false }) {
  return (
    <label className={cx('field', wide && 'wide')}>
      <span>{label}</span>
      {children}
    </label>
  );
}
