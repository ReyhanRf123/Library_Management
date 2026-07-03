import { useState, useEffect } from 'react';
import { FiBook, FiUsers, FiArrowRight, FiCheckCircle, FiAlertTriangle, FiClock } from 'react-icons/fi';
import StatCard from '../components/ui/StatCard';
import { dashboardService } from '../services/dashboardService';
import { formatDate } from '../utils/dateUtils';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await dashboardService.getStats();
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-display font-semibold text-secondary-800">Overview</h2>
        <p className="text-sm text-secondary-500">Library activity at a glance</p>
      </div>
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Books"
          value={stats?.totalBooks ?? 0}
          icon={<FiBook size={22} />}
          color="blue"
          subtitle="In collection"
        />
        <StatCard
          title="Total Members"
          value={stats?.totalMembers ?? 0}
          icon={<FiUsers size={22} />}
          color="purple"
          subtitle="Registered"
        />
        <StatCard
          title="Currently Borrowed"
          value={stats?.totalBorrowed ?? 0}
          icon={<FiArrowRight size={22} />}
          color="orange"
          subtitle="Active loans"
        />
        <StatCard
          title="Total Returned"
          value={stats?.totalReturned ?? 0}
          icon={<FiCheckCircle size={22} />}
          color="green"
          subtitle="All time"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Borrowings */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-secondary-800">Recent Borrowings</h3>
            <FiClock className="text-secondary-400" size={18} />
          </div>
          {stats?.recentBorrowings?.length === 0 ? (
            <p className="text-secondary-400 text-sm py-6 text-center">No recent borrowings</p>
          ) : (
            <div className="space-y-3">
              {stats?.recentBorrowings?.map((b) => (
                <div key={b._id} className="flex items-center gap-3 p-3 bg-secondary-50 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-semibold shrink-0">
                    {b.member?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-800 truncate">{b.book?.title}</p>
                    <p className="text-xs text-secondary-500">{b.member?.name} · Due {formatDate(b.dueDate)}</p>
                  </div>
                  <span className="badge-borrowed shrink-0">Borrowed</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue Books */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-secondary-800">Overdue Books</h3>
            <FiAlertTriangle className="text-red-400" size={18} />
          </div>
          {stats?.overdueBooks?.length === 0 ? (
            <p className="text-secondary-400 text-sm py-6 text-center">No overdue books</p>
          ) : (
            <div className="space-y-3">
              {stats?.overdueBooks?.map((b) => (
                <div key={b._id} className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-sm font-semibold shrink-0">
                    {b.member?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-800 truncate">{b.book?.title}</p>
                    <p className="text-xs text-red-500">Due {formatDate(b.dueDate)} · {b.member?.name}</p>
                  </div>
                  <span className="badge-overdue shrink-0">Overdue</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
