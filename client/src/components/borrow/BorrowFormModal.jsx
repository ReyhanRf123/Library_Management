import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { FormField, Input } from '../ui/FormComponents';
import { memberService } from '../../services/memberService';
import { bookService } from '../../services/bookService';
import { todayInputDate, defaultDueDate } from '../../utils/dateUtils';
import { FiSearch } from 'react-icons/fi';

export default function BorrowFormModal({ isOpen, onClose, onSubmit, loading }) {
  const [form, setForm] = useState({ memberId: '', bookId: '', borrowDate: todayInputDate(), dueDate: defaultDueDate(7) });
  const [errors, setErrors] = useState({});
  const [memberSearch, setMemberSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [showMemberList, setShowMemberList] = useState(false);
  const [showBookList, setShowBookList] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setForm({ memberId: '', bookId: '', borrowDate: todayInputDate(), dueDate: defaultDueDate(7) });
      setMemberSearch(''); setBookSearch('');
      setSelectedMember(null); setSelectedBook(null);
      setShowMemberList(false); setShowBookList(false);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    if (memberSearch.length < 2) { setMembers([]); return; }
    const t = setTimeout(async () => {
      const res = await memberService.getAll({ search: memberSearch, limit: 8 });
      setMembers(res.data.data);
    }, 300);
    return () => clearTimeout(t);
  }, [memberSearch]);

  useEffect(() => {
    if (bookSearch.length < 2) { setBooks([]); return; }
    const t = setTimeout(async () => {
      const res = await bookService.getAll({ search: bookSearch, limit: 8 });
      setBooks(res.data.data.filter((b) => b.availableStock > 0));
    }, 300);
    return () => clearTimeout(t);
  }, [bookSearch]);

  const validate = () => {
    const errs = {};
    if (!form.memberId) errs.memberId = 'Please select a member';
    if (!form.bookId) errs.bookId = 'Please select a book';
    if (!form.dueDate) errs.dueDate = 'Due date is required';
    else if (new Date(form.dueDate) <= new Date(form.borrowDate)) errs.dueDate = 'Due date must be after borrow date';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onSubmit({ memberId: form.memberId, bookId: form.bookId, borrowDate: form.borrowDate, dueDate: form.dueDate });
  };

  const selectMember = (m) => {
    setSelectedMember(m);
    setForm((p) => ({ ...p, memberId: m._id }));
    setMemberSearch(m.name);
    setShowMemberList(false);
    if (errors.memberId) setErrors((p) => ({ ...p, memberId: '' }));
  };

  const selectBook = (b) => {
    setSelectedBook(b);
    setForm((p) => ({ ...p, bookId: b._id }));
    setBookSearch(b.title);
    setShowBookList(false);
    if (errors.bookId) setErrors((p) => ({ ...p, bookId: '' }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Borrowing" size="md">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">

        {/* Member search */}
        <FormField label="Member" error={errors.memberId} required>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={16} />
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => { setMemberSearch(e.target.value); setSelectedMember(null); setForm((p) => ({ ...p, memberId: '' })); setShowMemberList(true); }}
              onFocus={() => setShowMemberList(true)}
              placeholder="Search member by name or ID..."
              className={`form-input pl-9 ${errors.memberId ? 'border-red-400' : ''}`}
              autoComplete="off"
            />
            {showMemberList && members.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-secondary-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {members.map((m) => (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => selectMember(m)}
                    className="w-full px-4 py-2.5 text-left hover:bg-secondary-50 border-b border-secondary-100 last:border-0"
                  >
                    <p className="text-sm font-medium text-secondary-800">{m.name}</p>
                    <p className="text-xs text-secondary-500">{m.studentId} · {m.department}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedMember && (
            <p className="text-xs text-green-600 mt-1">✓ {selectedMember.studentId} — {selectedMember.department}</p>
          )}
        </FormField>

        {/* Book search */}
        <FormField label="Book" error={errors.bookId} required>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={16} />
            <input
              type="text"
              value={bookSearch}
              onChange={(e) => { setBookSearch(e.target.value); setSelectedBook(null); setForm((p) => ({ ...p, bookId: '' })); setShowBookList(true); }}
              onFocus={() => setShowBookList(true)}
              placeholder="Search book by title, author, or ISBN..."
              className={`form-input pl-9 ${errors.bookId ? 'border-red-400' : ''}`}
              autoComplete="off"
            />
            {showBookList && books.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-secondary-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {books.map((b) => (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => selectBook(b)}
                    className="w-full px-4 py-2.5 text-left hover:bg-secondary-50 border-b border-secondary-100 last:border-0"
                  >
                    <p className="text-sm font-medium text-secondary-800">{b.title}</p>
                    <p className="text-xs text-secondary-500">{b.author} · Stock: {b.availableStock}</p>
                  </button>
                ))}
              </div>
            )}
            {showBookList && bookSearch.length >= 2 && books.length === 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-secondary-200 rounded-lg shadow-lg p-3">
                <p className="text-sm text-secondary-400 text-center">No available books found</p>
              </div>
            )}
          </div>
          {selectedBook && (
            <p className="text-xs text-green-600 mt-1">✓ Available stock: {selectedBook.availableStock}</p>
          )}
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Borrow Date" required>
            <Input
              type="date"
              value={form.borrowDate}
              onChange={(e) => setForm((p) => ({ ...p, borrowDate: e.target.value }))}
            />
          </FormField>
          <FormField label="Due Date" error={errors.dueDate} required>
            <Input
              type="date"
              value={form.dueDate}
              onChange={(e) => { setForm((p) => ({ ...p, dueDate: e.target.value })); if (errors.dueDate) setErrors((p) => ({ ...p, dueDate: '' })); }}
            />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
            ) : 'Create Borrowing'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
