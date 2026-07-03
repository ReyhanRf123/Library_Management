import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiCheck, FiX, FiClock } from 'react-icons/fi';
import { Table, Pagination } from '../components/ui/Table';
import { SearchInput } from '../components/ui/FormComponents';
import BorrowFormModal from '../components/borrow/BorrowFormModal';
import ApproveRequestModal from '../components/borrow/ApproveRequestModal';
import RejectRequestModal from '../components/borrow/RejectRequestModal';
import StatusBadge from '../components/ui/StatusBadge';
import { borrowingService } from '../services/borrowingService';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, isOverdue } from '../utils/dateUtils';

export default function BorrowPage() {
  const toast = useToast();
  const [borrowings, setBorrowings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formModal, setFormModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [pendingRequests, setPendingRequests] = useState([]);
  const [pendingLoading, setPendingLoading] = useState(true);
  const [approveModal, setApproveModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [processing, setProcessing] = useState(false);

  const debouncedSearch = useDebounce(search);

  const fetchBorrowings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await borrowingService.getAll({
        page, limit: 10, search: debouncedSearch, status: 'borrowed',
      });
      setBorrowings(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch borrowings');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  const fetchPending = useCallback(async () => {
    setPendingLoading(true);
    try {
      const res = await borrowingService.getPending();
      setPendingRequests(res.data.data);
    } catch {
      toast.error('Failed to fetch pending requests');
    } finally {
      setPendingLoading(false);
    }
  }, []);

  useEffect(() => { fetchBorrowings(); }, [fetchBorrowings]);
  useEffect(() => { fetchPending(); }, [fetchPending]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      await borrowingService.create(data);
      toast.success('Borrowing created successfully');
      setFormModal(false);
      fetchBorrowings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create borrowing');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (dueDate) => {
    setProcessing(true);
    try {
      await borrowingService.approve(approveModal._id, dueDate);
      toast.success('Request approved');
      setApproveModal(null);
      fetchPending();
      fetchBorrowings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to approve request');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (reason) => {
    setProcessing(true);
    try {
      await borrowingService.reject(rejectModal._id, reason);
      toast.success('Request rejected');
      setRejectModal(null);
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject request');
    } finally {
      setProcessing(false);
    }
  };

  const columns = [
    {
      key: 'member',
      label: 'Member',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.member?.name}</p>
          <p className="text-xs text-secondary-500">{row.member?.studentId}</p>
        </div>
      ),
    },
    {
      key: 'book',
      label: 'Book',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.book?.title}</p>
          <p className="text-xs text-secondary-500">{row.book?.author}</p>
        </div>
      ),
    },
    { key: 'borrowDate', label: 'Borrow Date', render: (row) => formatDate(row.borrowDate) },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (row) => (
        <span className={isOverdue(row.dueDate, row.status) ? 'text-red-600 font-medium' : ''}>
          {formatDate(row.dueDate)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <StatusBadge status={isOverdue(row.dueDate, row.status) ? 'overdue' : row.status} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-secondary-800">Borrow</h2>
          <p className="text-sm text-secondary-500">Manage active book borrowings</p>
        </div>
        <button onClick={() => setFormModal(true)} className="btn-primary">
          <FiPlus size={16} /> New Borrowing
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-secondary-200 flex items-center gap-2">
          <FiClock className="text-amber-500" size={18} />
          <h3 className="font-semibold text-secondary-800">Pending Requests</h3>
          {pendingRequests.length > 0 && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              {pendingRequests.length}
            </span>
          )}
        </div>
        {pendingLoading ? (
          <div className="p-6 text-center text-secondary-400 text-sm">Loading...</div>
        ) : pendingRequests.length === 0 ? (
          <div className="p-6 text-center text-secondary-400 text-sm">No pending requests</div>
        ) : (
          <div className="divide-y divide-secondary-100">
            {pendingRequests.map((req) => (
              <div key={req._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-secondary-800 text-sm">{req.book?.title}</p>
                  <p className="text-xs text-secondary-500">
                    Requested by {req.member?.name} ({req.member?.studentId}) · {formatDate(req.borrowDate)}
                  </p>
                  <p className="text-xs text-secondary-400">Stock available: {req.book?.availableStock}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setApproveModal(req)}
                    className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg"
                  >
                    <FiCheck size={14} /> Approve
                  </button>
                  <button
                    onClick={() => setRejectModal(req)}
                    className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg"
                  >
                    <FiX size={14} /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-secondary-200">
          <div className="max-w-xs">
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search borrowings..." />
          </div>
        </div>
        <Table columns={columns} data={borrowings} loading={loading} emptyMessage="No active borrowings" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <BorrowFormModal isOpen={formModal} onClose={() => setFormModal(false)} onSubmit={handleSubmit} loading={saving} />
      <ApproveRequestModal isOpen={!!approveModal} request={approveModal} onClose={() => setApproveModal(null)} onSubmit={handleApprove} loading={processing} />
      <RejectRequestModal isOpen={!!rejectModal} request={rejectModal} onClose={() => setRejectModal(null)} onSubmit={handleReject} loading={processing} />
    </div>
  );
}