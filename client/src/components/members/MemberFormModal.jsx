import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import { FormField, Input, Select } from '../ui/FormComponents';

const DEPARTMENTS = [
  'Informatics Engineering', 'Information Systems', 'Computer Engineering',
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Statistics', 'Other',
];

export default function MemberFormModal({ isOpen, onClose, onSubmit, member, loading }) {
  const isEdit = !!member;

  const [form, setForm] = useState({
    studentId: '', name: '', faculty: 'Faculty of Science and Technology',
    department: '', email: '', phone: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (member) {
      setForm({
        studentId: member.studentId || '',
        name: member.name || '',
        faculty: member.faculty || 'Faculty of Science and Technology',
        department: member.department || '',
        email: member.email || '',
        phone: member.phone || '',
      });
    } else {
      setForm({ studentId: '', name: '', faculty: 'Faculty of Science and Technology', department: '', email: '', phone: '' });
    }
    setErrors({});
  }, [member, isOpen]);

  const validate = () => {
    const errs = {};
    if (!form.studentId.trim()) errs.studentId = 'Student ID is required';
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.faculty.trim()) errs.faculty = 'Faculty is required';
    if (!form.department) errs.department = 'Department is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onSubmit(form);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Member' : 'Add New Member'} size="lg">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Student ID" error={errors.studentId} required>
            <Input name="studentId" value={form.studentId} onChange={handleChange} placeholder="e.g. 11223344" />
          </FormField>
          <FormField label="Full Name" error={errors.name} required>
            <Input name="name" value={form.name} onChange={handleChange} placeholder="Full name" />
          </FormField>
          <FormField label="Faculty" error={errors.faculty} required>
            <Input name="faculty" value={form.faculty} onChange={handleChange} placeholder="Faculty" />
          </FormField>
          <FormField label="Department" error={errors.department} required>
            <Select name="department" value={form.department} onChange={handleChange}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </FormField>
          <FormField label="Email" error={errors.email} required>
            <Input type="email" name="email" value={form.email} onChange={handleChange} placeholder="student@university.ac.id" />
          </FormField>
          <FormField label="Phone" error={errors.phone} required>
            <Input name="phone" value={form.phone} onChange={handleChange} placeholder="+62..." />
          </FormField>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
            ) : isEdit ? 'Update Member' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
