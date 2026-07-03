import { useState, useEffect } from 'react';
import { memberService } from '../services/memberService';
import { useAuth } from '../context/AuthContext';
import { FiBook, FiClock, FiCheckCircle, FiAlertCircle, FiAlertTriangle } from 'react-icons/fi';

export default function MemberDashboardPage() {
  const { user } = useAuth();
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await memberService.getMyBorrowings();
        setBorrowings(res.data.data);
      } catch (err) {
        console.error('Failed to load borrowings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

  // Hitung selisih hari sampai jatuh tempo (bisa negatif kalau sudah lewat)
  const daysUntilDue = (dueDate) => {
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((due - today) / (1000 * 60 * 60 * 24));
  };

  const pending = borrowings.filter((b) => b.status === 'pending');
  const active = borrowings.filter((b) => b.status === 'borrowed');
  const history = borrowings.filter((b) => b.status === 'returned');
  const rejected = borrowings.filter((b) => b.status === 'rejected');
  const totalFine = borrowings.reduce((sum, b) => sum + (b.fine || 0), 0);

  // Buku yang sudah overdue atau due dalam 2 hari ke depan
  const dueSoon = active.filter((b) => daysUntilDue(b.dueDate) <= 2);

  const getUrgency = (b) => {
    const days = daysUntilDue(b.dueDate);
    if (days < 0) return { level: 'overdue', label: `Overdue ${Math.abs(days)} day(s)`, color: 'text-red-600', dot: 'bg-red-500' };
    if (days === 0) return { level: 'today', label: 'Due today', color: 'text-red-500', dot: 'bg-red-400' };
    if (days <= 2) return { level: 'soon', label: `Due in ${days} day(s)`, color: 'text-amber-600', dot: 'bg-amber-500' };
    return { level: 'safe', label: `Due in ${days} day(s)`, color: 'text-secondary-500', dot: 'bg-green-500' };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Due soon / overdue banner */}
      {dueSoon.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <FiAlertTriangle className="text-red-500" size={18} />
            <h3 className="text-sm font-semibold text-red-800">
              {dueSoon.length} book{dueSoon.length > 1 ? 's' : ''} need{dueSoon.length === 1 ? 's' : ''} your attention
            </h3>
          </div>
          <div className="space-y-2">
            {dueSoon.map((b) => {
              const urgency = getUrgency(b);
              return (
                <div key={b._id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-secondary-800">{b.book?.title}</p>
                    <p className="text-xs text-secondary-400">Due: {formatDate(b.dueDate)}</p>
                  </div>
                  <span className={`text-xs font-semibold ${urgency.color}`}>{urgency.label}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-red-500 mt-3">
            Return your books on time to avoid a fine of Rp 1,000/day.
          </p>
        </div>
      )}

      {/* Profile card */}
      <div className="card">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gold-600" />
        <h2 className="text-lg font-semibold text-secondary-800 mb-4">Welcome, {user?.name}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-secondary-400">Student ID</p>
            <p className="text-secondary-800 font-medium">{user?.studentId}</p>
          </div>
          <div>
            <p className="text-secondary-400">Faculty</p>
            <p className="text-secondary-800 font-medium">{user?.faculty}</p>
          </div>
          <div>
            <p className="text-secondary-400">Department</p>
            <p className="text-secondary-800 font-medium">{user?.department}</p>
          </div>
          <div>
            <p className="text-secondary-400">Email</p>
            <p className="text-secondary-800 font-medium truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Pending & rejected requests */}
      {(pending.length > 0 || rejected.length > 0) && (
        <div className="space-y-3">
          {pending.map((b) => (
            <div key={b._id} className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800">
                  Request for "{b.book?.title}" is pending approval
                </p>
                <p className="text-xs text-amber-600 mt-0.5">Requested on {formatDate(b.borrowDate)}</p>
              </div>
            </div>
          ))}
          {rejected.map((b) => (
            <div key={b._id} className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">
                  Request for "{b.book?.title}" was rejected
                </p>
                <p className="text-xs text-red-600 mt-0.5">Reason: {b.rejectionReason || 'No reason provided'}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
            <FiBook className="text-primary-600" size={18} />
          </div>
          <div>
            <p className="text-secondary-400 text-xs">Currently Borrowed</p>
            <p className="text-xl font-bold text-secondary-800">{active.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <FiCheckCircle className="text-green-600" size={18} />
          </div>
          <div>
            <p className="text-secondary-400 text-xs">Total Returned</p>
            <p className="text-xl font-bold text-secondary-800">{history.length}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
            <FiAlertCircle className="text-red-600" size={18} />
          </div>
          <div>
            <p className="text-secondary-400 text-xs">Total Fine</p>
            <p className="text-xl font-bold text-secondary-800">Rp {totalFine.toLocaleString('id-ID')}</p>
          </div>
        </div>
      </div>

      {/* Active borrowings */}
      <div className="card">
        <h3 className="font-semibold text-secondary-800 mb-4">Borrowing History
          <FiClock size={16} /> Currently Borrowed
        </h3>
        {active.length === 0 ? (
          <p className="text-secondary-400 text-sm">No active borrowings.</p>
        ) : (
          <div className="space-y-3">
            {active.map((b) => {
              const urgency = getUrgency(b);
              return (
                <div key={b._id} className="flex items-center justify-between border-b border-secondary-100 pb-3 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${urgency.dot}`} />
                    <div>
                      <p className="text-secondary-800 font-medium text-sm">{b.book?.title}</p>
                      <p className="text-secondary-400 text-xs">by {b.book?.author}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-medium ${urgency.color}`}>{urgency.label}</p>
                    <p className="text-secondary-400 text-xs">Due: {formatDate(b.dueDate)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History */}
      <div className="card">
        <h3 className="font-semibold text-secondary-800 mb-4">Borrowing History</h3>
        {history.length === 0 ? (
          <p className="text-secondary-400 text-sm">No history yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map((b) => (
              <div key={b._id} className="flex items-center justify-between border-b border-secondary-100 pb-3 last:border-0">
                <div>
                  <p className="text-secondary-800 font-medium text-sm">{b.book?.title}</p>
                  <p className="text-secondary-400 text-xs">Returned: {formatDate(b.returnDate)}</p>
                </div>
                {b.fine > 0 && (
                  <p className="text-red-500 text-xs font-medium">Fine: Rp {b.fine.toLocaleString('id-ID')}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}