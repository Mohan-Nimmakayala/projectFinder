export const cx = (...classes) => classes.filter(Boolean).join(' ');

export function initials(name = 'PF') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function statusLabel(status = '') {
  return status.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());
}

export function openSlots(role) {
  const total = Number(role.totalSlots ?? role.slotCount ?? 0);
  const filled = Number(role.filledSlots ?? 0);
  return Math.max(total - filled, 0);
}

export function normalizeId(id) {
  return id == null ? '' : String(id);
}

export function groupBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}
