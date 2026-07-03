import { useState, useEffect, useRef } from 'react';
import Modal from '../ui/Modal';
import { FormField, Input, Select, Textarea } from '../ui/FormComponents';
import { FiUpload, FiX } from 'react-icons/fi';

const CATEGORIES = [
  'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Biology',
  'Engineering', 'Information Technology', 'Statistics', 'Research', 'Other',
];

const currentYear = new Date().getFullYear();

export default function BookFormModal({ isOpen, onClose, onSubmit, book, loading }) {
  const isEdit = !!book;
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: '', author: '', publisher: '', category: '', isbn: '',
    year: currentYear, quantity: 1,
  });
  const [errors, setErrors] = useState({});
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title || '',
        author: book.author || '',
        publisher: book.publisher || '',
        category: book.category || '',
        isbn: book.isbn || '',
        year: book.year || currentYear,
        quantity: book.quantity || 1,
      });
      setCoverPreview(book.coverImage ? book.coverImage : null);
    } else {
      setForm({ title: '', author: '', publisher: '', category: '', isbn: '', year: currentYear, quantity: 1 });
      setCoverPreview(null);
      setCoverFile(null);
    }
    setErrors({});
  }, [book, isOpen]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.author.trim()) errs.author = 'Author is required';
    if (!form.publisher.trim()) errs.publisher = 'Publisher is required';
    if (!form.category) errs.category = 'Category is required';
    if (!form.isbn.trim()) errs.isbn = 'ISBN is required';
    if (!form.year || form.year < 1000 || form.year > currentYear + 1) errs.year = 'Valid year required';
    if (!form.quantity || form.quantity < 0) errs.quantity = 'Quantity must be ≥ 0';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleRemoveCover = () => {
    setCoverFile(null);
    setCoverPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (coverFile) fd.append('coverImage', coverFile);

    onSubmit(fd);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Book' : 'Add New Book'} size="lg">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {/* Cover Image */}
        <div className="flex items-start gap-4">
          <div className="w-24 h-32 rounded-lg border-2 border-dashed border-secondary-300 hover:border-gold-400 transition-colors overflow-hidden bg-secondary-50 flex items-center justify-center shrink-0 relative">
            {coverPreview ? (
              <>
                <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={handleRemoveCover}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white"
                >
                  <FiX size={10} />
                </button>
              </>
            ) : (
              <div className="text-center text-secondary-400 text-xs px-2">
                <FiUpload size={20} className="mx-auto mb-1" />
                No cover
              </div>
            )}
          </div>
          <div className="flex-1">
            <label className="form-label">Cover Image</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-secondary-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
            />
            <p className="text-xs text-secondary-400 mt-1">JPEG, PNG, WEBP · Max 5MB</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Title" error={errors.title} required>
            <Input name="title" value={form.title} onChange={handleChange} placeholder="Book title" />
          </FormField>
          <FormField label="Author" error={errors.author} required>
            <Input name="author" value={form.author} onChange={handleChange} placeholder="Author name" />
          </FormField>
          <FormField label="Publisher" error={errors.publisher} required>
            <Input name="publisher" value={form.publisher} onChange={handleChange} placeholder="Publisher" />
          </FormField>
          <FormField label="Category" error={errors.category} required>
            <Select name="category" value={form.category} onChange={handleChange}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </FormField>
          <FormField label="ISBN" error={errors.isbn} required>
            <Input name="isbn" value={form.isbn} onChange={handleChange} placeholder="ISBN number" />
          </FormField>
          <FormField label="Publication Year" error={errors.year} required>
            <Input type="number" name="year" value={form.year} onChange={handleChange} min="1000" max={currentYear + 1} />
          </FormField>
          <FormField label="Quantity" error={errors.quantity} required>
            <Input type="number" name="quantity" value={form.quantity} onChange={handleChange} min="0" />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : isEdit ? 'Update Book' : 'Add Book'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
