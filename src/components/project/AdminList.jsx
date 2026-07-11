import { Plus, ToggleLeft, ToggleRight } from 'lucide-react';
import { cx } from '../../utils';

export default function AdminList({ title, items, value, setValue, onAdd, onToggle, reload }) {
  return (
    <div className="panel">
      <h2>{title}</h2>
      <form className="inline-form" onSubmit={onAdd}>
        <input className="input" value={value} onChange={(event) => setValue(event.target.value)} placeholder={`New ${title.toLowerCase().slice(0, -1)}`} />
        <button className="secondary" type="submit"><Plus size={16} /> Add</button>
      </form>
      <div className="admin-item-list">
        {items.map((item) => (
          <div className={cx('admin-item', !item.isActive && 'inactive')} key={item.id}>
            <span>{item.name}</span>
            <button
              className="icon-button"
              onClick={async () => { await onToggle(item.id); await reload(); }}
              aria-label={item.isActive ? 'Deactivate' : 'Activate'}
            >
              {item.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}