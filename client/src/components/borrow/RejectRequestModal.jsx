import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { FormField } from '../ui/FormComponents';

export default function RejectRequestModal({ isOpen, onClose, onSubmit, loading, request }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) { setReason(''); setError(''); }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) { setError('Please provide a reason'); return; }
    onSubmit(reason.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reject Borrow Request" size="sm">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {request && (
          <div className="bg-secondary-50 rounded-lg p-3 text-sm">
            <p className="font-medium text-secondary-800">{request.book?.title}</p>
            <p className="text-secondary-500 text-xs">
              Requested by {request.member?.name} ({request.member?.studentId})
            </p>
          </div>
        )}
        <FormField label="Reason for Rejection" error={error} required>
          <textarea
            value={reason}
            onChange={(e) => { setReason(e.target.value); setError(''); }}
            placeholder="e.g. Book reserved for another course"
            className={`form-input min-h-[80px] ${error ? 'border-red-400' : ''}`}
          />
        </FormField>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
          <button
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            disabled={loading}
          >
            {loading ? 'Rejecting...' : 'Reject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}