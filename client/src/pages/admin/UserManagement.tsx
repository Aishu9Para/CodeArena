import { useEffect, useState } from 'react';
import { Users, Shield, ShieldOff, Trash2, RefreshCw } from 'lucide-react';
import { adminService } from '../../services/admin.service';
import { User } from '../../types';
import { formatDate } from '../../utils/helpers';
import SearchBar from '../../components/ui/SearchBar';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Modal from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import { EmptyUsers } from '../../components/ui/EmptyStates';
import toast from 'react-hot-toast';

const ROLE_FILTERS = [
  { label: 'All',        value: '' },
  { label: 'Students',   value: 'STUDENT' },
  { label: 'Organizers', value: 'ORGANIZER' },
  { label: 'Admins',     value: 'ADMIN' },
];

export default function UserManagement() {
  const [users, setUsers]           = useState<User[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading]       = useState(true);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [roleModal, setRoleModal]   = useState<User | null>(null);
  const [newRole, setNewRole]       = useState('');
  const dSearch = useDebounce(search, 400);

  const fetchUsers = () => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), limit: '20' };
    if (dSearch)    params.search = dSearch;
    if (roleFilter) params.role   = roleFilter;
    adminService.getUsers(params)
      .then(d => { setUsers(d.users || []); setTotal(d.total || 0); setTotalPages(d.totalPages || 1); })
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [dSearch, roleFilter, page]);
  useEffect(() => { setPage(1); }, [dSearch, roleFilter]);

  const handleBlock = async (u: User) => {
    try {
      if (u.isBlocked) await adminService.unblockUser(u.id);
      else             await adminService.blockUser(u.id);
      toast.success(u.isBlocked ? 'User unblocked' : 'User blocked');
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    try {
      await adminService.deleteUser(deleteUser.id);
      setDeleteUser(null);
      toast.success('User deleted');
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  const handleRoleChange = async () => {
    if (!roleModal || !newRole) return;
    try {
      await adminService.changeRole(roleModal.id, newRole);
      setRoleModal(null);
      toast.success('Role updated');
      fetchUsers();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-.03em', marginBottom: 4 }}>
            User Management
          </h1>
          <p style={{ color: 'var(--text4)', fontSize: '.9rem' }}>{total} users total</p>
        </div>
        <button onClick={fetchUsers}
          style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 10, background: 'transparent', border: '1px solid var(--border)', color: 'var(--text2)', fontSize: '.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all .15s', fontFamily: "'Inter',sans-serif" }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(99,102,241,.4)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text2)'; }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name or email…" className="flex-1 min-w-56 max-w-sm" />
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 3 }}>
          {ROLE_FILTERS.map(f => (
            <button key={f.value} onClick={() => setRoleFilter(f.value)}
              style={{ padding: '6px 14px', borderRadius: 8, fontSize: '.78rem', fontWeight: 500, cursor: 'pointer', border: 'none', fontFamily: "'Inter',sans-serif", transition: 'all .15s', background: roleFilter === f.value ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'transparent', color: roleFilter === f.value ? '#fff' : 'var(--text3)', boxShadow: roleFilter === f.value ? '0 2px 8px rgba(99,102,241,.3)' : 'none' }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? <LoadingSpinner /> : users.length === 0 ? <EmptyUsers /> : (
        <>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th><th>Role</th><th>College</th><th>Joined</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div>
                        <p style={{ color: 'var(--text)', fontWeight: 600, fontSize: '.875rem' }}>{u.name}</p>
                        <p style={{ color: 'var(--text4)', fontSize: '.75rem' }}>{u.email}</p>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'badge-red' : u.role === 'ORGANIZER' ? 'badge-purple' : 'badge-indigo'}`}>{u.role}</span>
                    </td>
                    <td style={{ color: 'var(--text3)', fontSize: '.85rem' }}>{u.college || '—'}</td>
                    <td style={{ color: 'var(--text3)', fontSize: '.82rem' }}>{formatDate(u.createdAt)}</td>
                    <td>
                      {u.isBlocked
                        ? <span className="badge badge-red">Blocked</span>
                        : <span className="badge badge-green">Active</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button onClick={() => handleBlock(u)} title={u.isBlocked ? 'Unblock' : 'Block'}
                          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: u.isBlocked ? '#22c55e' : '#f59e0b', transition: 'background .15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = u.isBlocked ? 'rgba(34,197,94,.1)' : 'rgba(245,158,11,.1)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          {u.isBlocked ? <ShieldOff size={15} /> : <Shield size={15} />}
                        </button>
                        <button onClick={() => { setRoleModal(u); setNewRole(u.role); }}
                          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1', transition: 'background .15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,.1)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          <RefreshCw size={14} />
                        </button>
                        <button onClick={() => setDeleteUser(u)}
                          style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', transition: 'background .15s' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,.1)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {/* Delete modal */}
      <Modal isOpen={!!deleteUser} onClose={() => setDeleteUser(null)} title="Delete User" size="sm">
        <p style={{ color: 'var(--text2)', fontSize: '.9rem', marginBottom: 6 }}>
          Delete <strong style={{ color: 'var(--text)' }}>{deleteUser?.name}</strong>?
        </p>
        <p style={{ color: 'var(--text4)', fontSize: '.8rem', marginBottom: 24 }}>
          This will permanently remove the user and all their data.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setDeleteUser(null)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button onClick={handleDelete} className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }}>Delete</button>
        </div>
      </Modal>

      {/* Role modal */}
      <Modal isOpen={!!roleModal} onClose={() => setRoleModal(null)} title="Change Role" size="sm">
        <p style={{ color: 'var(--text2)', fontSize: '.875rem', marginBottom: 16 }}>
          Change role for <strong style={{ color: 'var(--text)' }}>{roleModal?.name}</strong>
        </p>
        <select value={newRole} onChange={e => setNewRole(e.target.value)} className="input" style={{ marginBottom: 16 }}>
          {['STUDENT', 'ORGANIZER', 'ADMIN'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setRoleModal(null)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button onClick={handleRoleChange} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Update Role</button>
        </div>
      </Modal>
    </div>
  );
}
