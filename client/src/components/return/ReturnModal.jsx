import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { FormField, Input } from '../ui/FormComponents';
import { formatDate, todayInputDate, formatCurrency } from '../../utils/dateUtils';

export default function ReturnModal({ isOpen, onClose, onSubmit, borrowing, loading }) {
  const [returnDate, setReturnDate] = useState(todayInputDate());
  const [fine, setFine] = useState(0);

  useEffect(() => {
    if (borrowing) {
      setReturnDate(todayInputDate());
    }
  }, [borrowing, isOpen]);

  useEffect(() => {
    if (!borrowing) return;
    const due = new Date(borrowing.dueDate);
    const ret = new Date(returnDate);
    if (ret > due) {
      const days = Math.ceil((ret - due) / (1000 * 60 * 60 * 24));
      setFine(days * 1000);
    } else {
      setFine(0);
    }
  }, [returnDate, borrowing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ returnDate });
  };

  if (!borrowing) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Return Book" size="sm">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="bg-secondary-50 rounded-lg p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-secondary-500">Book</span>
            <span className="font-medium text-secondary-800 text-right max-w-[200px]">{borrowing.book?.title}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-secondary-500">Member</span>
            <span className="font-medium text-secondary-800">{borrowing.member?.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-secondary-500">Borrow Date</span>
            <span className="text-secondary-700">{formatDate(borrowing.borrowDate)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-secondary-500">Due Date</span>
            <span className={`font-medium ${new Date() > new Date(borrowing.dueDate) ? 'text-red-600' : 'text-secondary-700'}`}>
              {formatDate(borrowing.dueDate)}
            </span>
          </div>
        </div>

        <FormField label="Return Date" required>
          <Input
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            min={borrowing.borrowDate?.split('T')[0]}
          />
        </FormField>

        {fine > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-red-700">Overdue Fine</p>
                <p className="text-xs text-red-500 mt-0.5">Rp 1,000 per day</p>
              </div>
              <p className="text-lg font-bold text-red-700">{formatCurrency(fine)}</p>
            </div>
          </div>
        )}

        {fine === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-700 text-center font-medium">✓ No fine — returned on time</p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-success" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
            ) : 'Confirm Return'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
