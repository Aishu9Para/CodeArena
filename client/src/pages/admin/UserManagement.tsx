import { useEffect, useState } from 'react';
import { Users, Shield, ShieldOff, Trash2, RefreshCw } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { User } from '../../types';
import { formatDate, getContestStatusBadge } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [roleModal, setRoleModal] = useState<User | null>(null);
  const [newRole, setNewRole] = useState('');
  const dSearch = useDebounce(search, 400);

  const fetch = () => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: '20' };
    if (dSearch) params.search = dSearch;
    if (roleFilter) params.role = roleFilter;
    adminService.getUsers(params)
      .then(d => { setUsers(d.users); setTotal(d.total); setTotalPages(d.totalPages); })
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [dSearch, roleFilter, page]);
  useEffect(() => { setPage(1); }, [dSearch, roleFilter]);

  const handleBlock = async (u: User) => {
    try {
      if (u.isBlocked) await adminService.unblockUser(u.id);
      else await adminService.blockUser(u.id);
      toast.success(u.isBlocked ? 'User unblocked' : 'User blocked');
      fetch();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    try {
      await adminService.deleteUser(deleteUser.id);
      setDeleteUser(null);
      toast.success('User deleted');
      fetch();
    } catch { toast.error('Failed'); }
  };

  const handleRoleChange = async () => {
    if (!roleModal || !newRole) return;
    try {
      await adminService.changeRole(roleModal.id, newRole);
      setRoleModal(null);
      toast.success('Role updated');
      fetch();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">User Management</h1>
          <p className="text-slate-400 mt-1">{total} users total</p>
        </div>
        <button onClick={fetch} className="btn-secondary text-sm flex items-center gap-2"><RefreshCw size={14} /> Refresh</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name or email..." className="flex-1 min-w-48 max-w-sm" />
        <div className="flex gap-1">
          {[['', 'All'], ['STUDENT', 'Students'], ['ORGANIZER', 'Organizers'], ['ADMIN', 'Admins']].map(([v, l]) => (
            <button key={v} onClick={() => setRoleFilter(v)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${roleFilter === v ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700'}`}>{l}</button>
          ))}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>User</th><th>Role</th><th>College</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div>
                        <p className="text-white font-medium text-sm">{u.name}</p>
                        <p className="text-slate-500 text-xs">{u.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'badge-red' : u.role === 'ORGANIZER' ? 'badge-purple' : 'badge-blue'}`}>{u.role}</span>
                    </td>
                    <td className="text-slate-400 text-sm">{u.college || '—'}</td>
                    <td className="text-slate-400 text-sm">{formatDate(u.createdAt)}</td>
                    <td>
                      {u.isBlocked ? <span className="badge badge-red">Blocked</span> : <span className="badge badge-green">Active</span>}
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => handleBlock(u)} title={u.isBlocked ? 'Unblock' : 'Block'}
                          className={`p-1.5 rounded-lg transition-colors ${u.isBlocked ? 'text-green-400 hover:bg-green-500/10' : 'text-yellow-400 hover:bg-yellow-500/10'}`}>
                          {u.isBlocked ? <ShieldOff size={14} /> : <Shield size={14} />}
                        </button>
                        <button onClick={() => { setRoleModal(u); setNewRole(u.role); }} className="p-1.5 rounded-lg text-blue-400 hover:bg-blue-500/10 transition-colors"><RefreshCw size={14} /></button>
                        <button onClick={() => setDeleteUser(u)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan={6} className="text-center py-8 text-slate-500">No users found</td></tr>}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={!!deleteUser} onClose={() => setDeleteUser(null)} title="Delete User" size="sm">
        <p className="text-slate-300 text-sm mb-2">Delete <strong className="text-white">{deleteUser?.name}</strong>?</p>
        <p className="text-slate-500 text-xs mb-6">This will permanently remove the user and all their data.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteUser(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleDelete} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>

      <Modal isOpen={!!roleModal} onClose={() => setRoleModal(null)} title="Change Role" size="sm">
        <p className="text-slate-300 text-sm mb-4">Change role for <strong className="text-white">{roleModal?.name}</strong></p>
        <select value={newRole} onChange={e => setNewRole(e.target.value)} className="input mb-4">
          {['STUDENT', 'ORGANIZER', 'ADMIN'].map(r => <option key={r}>{r}</option>)}
        </select>
        <div className="flex gap-3">
          <button onClick={() => setRoleModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleRoleChange} className="btn-primary flex-1 justify-center">Update Role</button>
        </div>
      </Modal>
    </div>
  );
}
