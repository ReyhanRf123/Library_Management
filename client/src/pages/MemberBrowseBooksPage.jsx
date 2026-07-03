import { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiBookOpen } from 'react-icons/fi';
import { bookService } from '../services/bookService';
import { memberService } from '../services/memberService';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';

export default function MemberBrowseBooksPage() {
  const toast = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [requestingId, setRequestingId] = useState(null);
  const debouncedSearch = useDebounce(search);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookService.getAll({ search: debouncedSearch, limit: 20 });
      setBooks(res.data.data);
    } catch {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleRequest = async (book) => {
    setRequestingId(book._id);
    try {
      await memberService.requestBorrow(book._id);
      toast.success(`Request for "${book.title}" submitted. Wait for admin approval.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-display font-semibold text-secondary-800">Browse Books</h2>
        <p className="text-sm text-secondary-500">Find a book and request to borrow it</p>
      </div>

      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author, or ISBN..."
          className="form-input pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : books.length === 0 ? (
        <div className="card text-center py-16 text-secondary-400 text-sm">No books found</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => (
            <div key={book._id} className="card flex flex-col">
              <div className="flex gap-3 mb-3">
                <div className="w-14 h-20 bg-secondary-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <FiBookOpen className="text-secondary-300" size={24} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-secondary-800 text-sm line-clamp-2">{book.title}</p>
                  <p className="text-xs text-secondary-500 mt-0.5">{book.author}</p>
                  <p className="text-xs text-secondary-400 mt-0.5">{book.category}</p>
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between">
                <span className={`text-xs font-medium ${book.availableStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {book.availableStock > 0 ? `${book.availableStock} available` : 'Out of stock'}
                </span>
                <button
                  onClick={() => handleRequest(book)}
                  disabled={book.availableStock < 1 || requestingId === book._id}
                  className="btn-primary text-xs px-3 py-1.5 disabled:opacity-50"
                >
                  {requestingId === book._id ? 'Requesting...' : 'Request'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}