export default function StatCard({ title, value, icon, color, subtitle }) {
  const colors = {
    blue: { bg: 'bg-primary-50', text: 'text-primary-700', bar: 'bg-primary-600' },
    purple: { bg: 'bg-gold-50', text: 'text-gold-700', bar: 'bg-gold-600' },
    orange: { bg: 'bg-red-50', text: 'text-red-600', bar: 'bg-red-500' },
    green: { bg: 'bg-accent-50', text: 'text-accent-600', bar: 'bg-accent-600' },
  };
  const c = colors[color] || colors.blue;

  return (
    <div className="card relative overflow-hidden flex items-center gap-4">
      <div className={`absolute top-0 left-0 right-0 h-1 ${c.bar}`} />
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${c.bg} ${c.text}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono uppercase tracking-wide text-secondary-500 font-medium">{title}</p>
        <p className="text-3xl font-display font-semibold text-secondary-800 mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-secondary-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}