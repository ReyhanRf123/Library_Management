import { useState, useEffect, useCallback } from 'react';
import { FiArrowLeft, FiSearch, FiCheckCircle, FiAlertCircle, FiCalendar } from 'react-icons/fi';
import { Table, Pagination } from '../components/ui/Table';
import { SearchInput } from '../components/ui/FormComponents';
import Modal from '../components/ui/Modal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { borrowingService } from '../services/borrowingService';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, formatRupiah, daysDiff } from '../utils/dateUtils';

export default function ReturnPage() {
  const toast = useToast();
  const [borrowings, setBorrowings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);

  // Return modal state
  const [returnModal, setReturnModal] = useState(false);
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [returnDate, setReturnDate] = useState('');
  const [previewFine, setPreviewFine] = useState(0);
  const [isOverdue, setIsOverdue] = useState(false);

  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchBorrowings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await borrowingService.getAll({
        page,
        limit: 10,
        search: debouncedSearch,
        status: 'borrowed',
      });
      setBorrowings(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch active borrowings');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchBorrowings(); }, [fetchBorrowings]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const openReturnModal = (borrow) => {
    setSelectedBorrow(borrow);
    const today = new Date().toISOString().split('T')[0];
    setReturnDate(today);
    calculateFinePreview(borrow, today);
    setReturnModal(true);
  };

  const calculateFinePreview = (borrow, date) => {
    if (!borrow || !date) return;
    const due = new Date(borrow.dueDate);
    const ret = new Date(date);
    if (ret > due) {
      const days = Math.ceil((ret - due) / (1000 * 60 * 60 * 24));
      setPreviewFine(days * 1000);
      setIsOverdue(true);
    } else {
      setPreviewFine(0);
      setIsOverdue(false);
    }
  };

  const handleReturnDateChange = (e) => {
    setReturnDate(e.target.value);
    calculateFinePreview(selectedBorrow, e.target.value);
  };

  const handleReturnConfirm = async () => {
    setSaving(true);
    try {
      await borrowingService.returnBook(selectedBorrow._id, { returnDate });
      toast.success('Book returned successfully');
      setConfirmModal(false);
      setReturnModal(false);
      fetchBorrowings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process return');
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
    {
      key: 'borrowDate',
      label: 'Borrow Date',
      render: (row) => formatDate(row.borrowDate),
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (row) => {
        const overdue = new Date() > new Date(row.dueDate);
        return (
          <span className={overdue ? 'text-red-600 font-medium' : 'text-secondary-700'}>
            {formatDate(row.dueDate)}
            {overdue && (
              <span className="ml-1 text-xs text-red-500">
                ({Math.abs(daysDiff(row.dueDate, new Date()))}d overdue)
              </span>
            )}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const overdue = new Date() > new Date(row.dueDate);
        return overdue ? (
          <span className="badge-overdue">Overdue</span>
        ) : (
          <span className="badge-borrowed">Borrowed</span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '100px',
      render: (row) => (
        <button
          onClick={() => openReturnModal(row)}
          className="btn-success text-xs px-3 py-1.5"
        >
          <FiArrowLeft size={13} /> Return
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-display font-semibold text-secondary-800">Book Return</h2>
          <p className="text-sm text-secondary-500">Process book returns and calculate fines</p>
        </div>
        <div className="flex items-center gap-2 bg-gold-50 border border-gold-200 rounded-lg px-3 py-2">
          <FiAlertCircle className="text-gold-600 shrink-0" size={16} />
          <p className="text-xs text-gold-700 font-mono">Fine: <strong>Rp 1,000</strong> per overdue day</p>
        </div>
      </div>

      {/* Table card */}
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-secondary-200">
          <div className="max-w-xs">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by member or book..."
            />
          </div>
        </div>
        <Table
          columns={columns}
          data={borrowings}
          loading={loading}
          emptyMessage="No active borrowings found"
        />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      {/* Return Detail Modal */}
      <Modal
        isOpen={returnModal}
        onClose={() => setReturnModal(false)}
        title="Process Book Return"
        size="md"
      >
        {selectedBorrow && (
          <div className="p-6 space-y-5">
            {/* Borrowing info */}
            <div className="bg-secondary-50 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-secondary-500 text-xs mb-0.5">Member</p>
                  <p className="font-medium text-secondary-800">{selectedBorrow.member?.name}</p>
                  <p className="text-xs text-secondary-500">{selectedBorrow.member?.studentId}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-xs mb-0.5">Book</p>
                  <p className="font-medium text-secondary-800">{selectedBorrow.book?.title}</p>
                  <p className="text-xs text-secondary-500">{selectedBorrow.book?.author}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-xs mb-0.5">Borrow Date</p>
                  <p className="font-medium">{formatDate(selectedBorrow.borrowDate)}</p>
                </div>
                <div>
                  <p className="text-secondary-500 text-xs mb-0.5">Due Date</p>
                  <p className={`font-medium ${new Date() > new Date(selectedBorrow.dueDate) ? 'text-red-600' : ''}`}>
                    {formatDate(selectedBorrow.dueDate)}
                  </p>
                </div>
              </div>
            </div>

            {/* Return date picker */}
            <div>
              <label className="form-label">
                <FiCalendar size={14} className="inline mr-1" />
                Return Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                className="form-input"
                value={returnDate}
                max={new Date().toISOString().split('T')[0]}
                onChange={handleReturnDateChange}
              />
            </div>

            {/* Fine preview */}
            <div className={`rounded-lg p-4 ${isOverdue ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isOverdue ? (
                    <FiAlertCircle className="text-red-500" size={18} />
                  ) : (
                    <FiCheckCircle className="text-green-500" size={18} />
                  )}
                  <span className={`font-medium text-sm ${isOverdue ? 'text-red-700' : 'text-green-700'}`}>
                    {isOverdue ? 'Overdue — Fine Applied' : 'Returned On Time'}
                  </span>
                </div>
                <span className={`font-bold text-lg ${isOverdue ? 'text-red-600' : 'text-green-600'}`}>
                  {formatRupiah(previewFine)}
                </span>
              </div>
              {isOverdue && (
                <p className="text-xs text-red-600 mt-1 ml-6">
                  {previewFine / 1000} day(s) × Rp 1,000 = {formatRupiah(previewFine)}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button onClick={() => setReturnModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => setConfirmModal(true)}
                className="btn-success"
              >
                <FiCheckCircle size={16} /> Confirm Return
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirm return */}
      <ConfirmModal
        isOpen={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleReturnConfirm}
        title="Confirm Return"
        message={`Confirm return of "${selectedBorrow?.book?.title}" by ${selectedBorrow?.member?.name}?${previewFine > 0 ? ` Fine of ${formatRupiah(previewFine)} will be recorded.` : ''}`}
        confirmText="Confirm Return"
        loading={saving}
      />
    </div>
  );
}
