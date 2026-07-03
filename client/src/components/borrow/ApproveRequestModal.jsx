import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { FormField, Input } from '../ui/FormComponents';
import { defaultDueDate } from '../../utils/dateUtils';

export default function ApproveRequestModal({ isOpen, onClose, onSubmit, loading, request }) {
  const [dueDate, setDueDate] = useState(defaultDueDate(7));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) { setDueDate(defaultDueDate(7)); setError(''); }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!dueDate) { setError('Due date is required'); return; }
    onSubmit(dueDate);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Approve Borrow Request" size="sm">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {request && (
          <div className="bg-secondary-50 rounded-lg p-3 text-sm">
            <p className="font-medium text-secondary-800">{request.book?.title}</p>
            <p className="text-secondary-500 text-xs">
              Requested by {request.member?.name} ({request.member?.studentId})
            </p>
          </div>
        )}
        <FormField label="Due Date" error={error} required>
          <Input
            type="date"
            value={dueDate}
            onChange={(e) => { setDueDate(e.target.value); setError(''); }}
          />
        </FormField>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Approving...' : 'Approve'}
          </button>
        </div>
      </form>
    </Modal>
  );
}