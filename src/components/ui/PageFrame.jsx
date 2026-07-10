import { cx } from '../../utils';

export default function PageFrame({ children, narrow = false }) {
  return <div className={cx('page-frame', narrow && 'narrow')}>{children}</div>;
}
