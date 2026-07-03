export default function StatusBadge({ status }) {
  const map = {
    borrowed: 'badge-borrowed',
    returned: 'badge-returned',
    overdue: 'badge-overdue',
    pending: 'badge-pending',
    rejected: 'badge-rejected',
  };
  return (
    <span className={map[status] || 'badge-borrowed'}>
      {status}
    </span>
  );
}