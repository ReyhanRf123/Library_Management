import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiImage } from 'react-icons/fi';
import { Table, Pagination } from '../components/ui/Table';
import { SearchInput } from '../components/ui/FormComponents';
import BookFormModal from '../components/books/BookFormModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { bookService } from '../services/bookService';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';

export default function BooksPage() {
  const toast = useToast();
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formModal, setFormModal] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebounce(search);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookService.getAll({ page, limit: 10, search: debouncedSearch });
      setBooks(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch books');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const openAdd = () => { setEditBook(null); setFormModal(true); };
  const openEdit = (book) => { setEditBook(book); setFormModal(true); };
  const openDelete = (book) => { setDeleteTarget(book); setDeleteModal(true); };

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editBook) {
        await bookService.update(editBook._id, formData);
        toast.success('Book updated successfully');
      } else {
        await bookService.create(formData);
        toast.success('Book added successfully');
      }
      setFormModal(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save book');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await bookService.delete(deleteTarget._id);
      toast.success('Book deleted successfully');
      setDeleteModal(false);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'cover',
      label: '',
      width: '60px',
      render: (row) =>
        row.coverImage ? (
          <img src={row.coverImage} alt={row.title} className="w-10 h-14 object-cover rounded" />
        ) : (
          <div className="w-10 h-14 bg-secondary-100 rounded flex items-center justify-center">
            <FiImage className="text-secondary-400" size={16} />
          </div>
        ),
    },
    {
      key: 'title',
      label: 'Book',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.title}</p>
          <p className="text-xs text-secondary-500">{row.author}</p>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    { key: 'isbn', label: 'ISBN' },
    { key: 'year', label: 'Year' },
    {
      key: 'stock',
      label: 'Stock',
      render: (row) => (
        <span className={`font-medium ${row.availableStock === 0 ? 'text-red-500' : 'text-green-600'}`}>
          {row.availableStock} / {row.quantity}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '100px',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="Edit"
          >
            <FiEdit2 size={15} />
          </button>
          <button
            onClick={() => openDelete(row)}
            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <FiTrash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-secondary-800">Books</h2>
          <p className="text-sm text-secondary-500">Manage library book collection</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus size={16} /> Add Book
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-secondary-200">
          <div className="max-w-xs">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search books..."
            />
          </div>
        </div>
        <Table columns={columns} data={books} loading={loading} emptyMessage="No books found" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <BookFormModal
        isOpen={formModal}
        onClose={() => setFormModal(false)}
        onSubmit={handleSubmit}
        book={editBook}
        loading={saving}
      />

      <ConfirmModal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Book"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={saving}
      />
    </div>
  );
}
