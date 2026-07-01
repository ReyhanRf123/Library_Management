import { useState, useEffect, useCallback } from 'react';
import { FiPlus } from 'react-icons/fi';
import { Table, Pagination } from '../components/ui/Table';
import { SearchInput } from '../components/ui/FormComponents';
import BorrowFormModal from '../components/borrow/BorrowFormModal';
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

  useEffect(() => { fetchBorrowings(); }, [fetchBorrowings]);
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
    <div className="space-y-4">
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
        <div className="p-4 border-b border-secondary-200">
          <div className="max-w-xs">
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search borrowings..." />
          </div>
        </div>
        <Table columns={columns} data={borrowings} loading={loading} emptyMessage="No active borrowings" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <BorrowFormModal
        isOpen={formModal}
        onClose={() => setFormModal(false)}
        onSubmit={handleSubmit}
        loading={saving}
      />
    </div>
  );
}
