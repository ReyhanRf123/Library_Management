export default function StatCard({ title, value, icon, color, subtitle }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color] || colors.blue}`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-secondary-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-secondary-800 mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-secondary-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}
