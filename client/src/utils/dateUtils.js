export function formatDate(date) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function isOverdue(dueDate, status) {
  if (status === 'returned') return false;
  return new Date() > new Date(dueDate);
}

export function toInputDate(date) {
  if (!date) return '';
  return new Date(date).toISOString().split('T')[0];
}

export function todayInputDate() {
  return new Date().toISOString().split('T')[0];
}

export function defaultDueDate(days = 7) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function formatRupiah(amount) {
  if (!amount && amount !== 0) return '—';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function daysDiff(dateA, dateB) {
  const a = new Date(dateA);
  const b = new Date(dateB);
  return Math.ceil((b - a) / (1000 * 60 * 60 * 24));
}
