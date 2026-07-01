export default function StatusBadge({ status }) {
  const map = {
    borrowed: 'badge-borrowed',
    returned: 'badge-returned',
    overdue: 'badge-overdue',
  };
  return (
    <span className={map[status] || 'badge-borrowed'}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
