import { useState, useEffect, useCallback } from 'react';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Table, Pagination } from '../components/ui/Table';
import { SearchInput } from '../components/ui/FormComponents';
import MemberFormModal from '../components/members/MemberFormModal';
import ConfirmModal from '../components/ui/ConfirmModal';
import { memberService } from '../services/memberService';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';

export default function MembersPage() {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [formModal, setFormModal] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const debouncedSearch = useDebounce(search);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await memberService.getAll({ page, limit: 10, search: debouncedSearch });
      setMembers(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Failed to fetch members');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  const handleSubmit = async (data) => {
    setSaving(true);
    try {
      if (editMember) {
        await memberService.update(editMember._id, data);
        toast.success('Member updated successfully');
      } else {
        await memberService.create(data);
        toast.success('Member added successfully');
      }
      setFormModal(false);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save member');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await memberService.delete(deleteTarget._id);
      toast.success('Member deleted successfully');
      setDeleteModal(false);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete member');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'avatar',
      label: '',
      width: '50px',
      render: (row) => (
        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm">
          {row.name?.charAt(0).toUpperCase()}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Member',
      render: (row) => (
        <div>
          <p className="font-medium text-secondary-800">{row.name}</p>
          <p className="text-xs text-secondary-500">{row.studentId}</p>
        </div>
      ),
    },
    { key: 'department', label: 'Department' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'actions',
      label: 'Actions',
      width: '100px',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setEditMember(row); setFormModal(true); }}
            className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          >
            <FiEdit2 size={15} />
          </button>
          <button
            onClick={() => { setDeleteTarget(row); setDeleteModal(true); }}
            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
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
          <h2 className="text-xl font-display font-semibold text-secondary-800">Members</h2>
          <p className="text-sm text-secondary-500">Manage registered library members</p>
        </div>
        <button onClick={() => { setEditMember(null); setFormModal(true); }} className="btn-primary">
          <FiPlus size={16} /> Add Member
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-secondary-200">
          <div className="max-w-xs">
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members..." />
          </div>
        </div>
        <Table columns={columns} data={members} loading={loading} emptyMessage="No members found" />
        <Pagination pagination={pagination} onPageChange={setPage} />
      </div>

      <MemberFormModal
        isOpen={formModal}
        onClose={() => setFormModal(false)}
        onSubmit={handleSubmit}
        member={editMember}
        loading={saving}
      />

      <ConfirmModal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Member"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        loading={saving}
      />
    </div>
  );
}
