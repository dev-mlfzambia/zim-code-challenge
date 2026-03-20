import React, { useState, useEffect, useCallback } from 'react';
import { getUsers, approveUser, rejectUser, deleteUser, resetUserPassword, updateUser, getBranches, createBranch } from '../../api/api';
import '../dashboards/Dashboard.css';
import './AdminDashboard.css';

const ROLES = ['loan_officer', 'branch_manager', 'admin'];
const STATUSES = ['approved', 'pending', 'rejected'];

const StatusBadge = ({ status }) => {
    const styles = {
        approved: { bg: 'rgba(76,175,80,0.15)', color: '#A5D6A7', label: '✅ Approved' },
        pending:  { bg: 'rgba(255,193,7,0.15)',  color: '#FFD54F', label: '⏳ Pending'  },
        rejected: { bg: 'rgba(244,67,54,0.15)',  color: '#EF9A9A', label: '❌ Rejected'  },
    };
    const s = styles[status] || styles.pending;
    return (
        <span style={{
            background: s.bg, color: s.color,
            padding: '0.25rem 0.75rem', borderRadius: '20px',
            fontSize: '0.78rem', fontWeight: 700,
        }}>{s.label}</span>
    );
};

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('users');
    const [users, setUsers] = useState([]);
    const [branches, setBranches] = useState([]);
    const [newBranchName, setNewBranchName] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const [filterStatus, setFilterStatus] = useState('all');

    // Password Reset Modal
    const [resetModal, setResetModal] = useState(null); // { id, name }
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);

    // Edit Role Modal
    const [editUser, setEditUser] = useState(null);
    const [editRole, setEditRole] = useState('');
    const [editBranch, setEditBranch] = useState('');
    const [editStatus, setEditStatus] = useState('');

    const flash = (type, msg) => {
        if (type === 'success') { setSuccess(msg); setError(''); }
        else { setError(msg); setSuccess(''); }
        setTimeout(() => { setSuccess(''); setError(''); }, 4000);
    };

    const fetchUsers = useCallback(async () => {
        try { const { data } = await getUsers(); setUsers(data); }
        catch { flash('error', 'Failed to fetch users.'); }
    }, []);

    const fetchBranches = useCallback(async () => {
        try { const { data } = await getBranches(); setBranches(data); }
        catch { flash('error', 'Failed to fetch branches.'); }
    }, []);

    useEffect(() => { fetchUsers(); fetchBranches(); }, [fetchUsers, fetchBranches]);

    // ── Actions ──────────────────────────────────────────────────
    const handleApprove = async (id) => {
        try { await approveUser(id); flash('success', 'User approved.'); fetchUsers(); }
        catch { flash('error', 'Failed to approve.'); }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Reject this user? They will lose access.')) return;
        try { await rejectUser(id); flash('success', 'User rejected.'); fetchUsers(); }
        catch { flash('error', 'Failed to reject.'); }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Permanently delete user "${name}"? This cannot be undone.`)) return;
        try { await deleteUser(id); flash('success', 'User deleted.'); fetchUsers(); }
        catch { flash('error', 'Failed to delete.'); }
    };

    const handleResetPassword = async () => {
        if (!newPassword || newPassword.length < 6) return flash('error', 'Password must be at least 6 characters.');
        if (newPassword !== confirmPassword) return flash('error', 'Passwords do not match.');
        try {
            await resetUserPassword(resetModal.id, newPassword);
            flash('success', `Password for "${resetModal.name}" has been reset successfully.`);
            setResetModal(null); setNewPassword(''); setConfirmPassword('');
        } catch { flash('error', 'Failed to reset password.'); }
    };

    const handleEditSave = async () => {
        try {
            await updateUser(editUser.id, { role: editRole, branch_id: editBranch ? +editBranch : null, status: editStatus });
            flash('success', `User "${editUser.name}" updated.`);
            setEditUser(null); fetchUsers();
        } catch { flash('error', 'Failed to update user.'); }
    };

    const handleCreateBranch = async (e) => {
        e.preventDefault();
        try { await createBranch({ name: newBranchName }); flash('success', 'Branch created!'); setNewBranchName(''); fetchBranches(); }
        catch { flash('error', 'Failed to create branch.'); }
    };

    // ── Filtering ────────────────────────────────────────────────
    const filteredUsers = users.filter(u => {
        const matchSearch = !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
        const matchRole = filterRole === 'all' || u.role === filterRole;
        const matchStatus = filterStatus === 'all' || u.status === filterStatus;
        return matchSearch && matchRole && matchStatus;
    });

    const statCounts = {
        total: users.length,
        approved: users.filter(u => u.status === 'approved').length,
        pending: users.filter(u => u.status === 'pending').length,
        rejected: users.filter(u => u.status === 'rejected').length,
    };

    return (
        <div className="bm-page">
            {/* Header */}
            <div className="bm-hero" style={{ background: 'linear-gradient(135deg, rgba(10,37,64,0.92), rgba(120,10,10,0.7))' }}>
                <h1>👑 IT Admin Panel</h1>
                <p>User management, access control & system configuration</p>
            </div>

            <div className="bm-body">
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                {/* Summary Cards */}
                <div className="bm-stats">
                    {[
                        { icon: '👥', label: 'Total Users', value: statCounts.total },
                        { icon: '✅', label: 'Approved', value: statCounts.approved },
                        { icon: '⏳', label: 'Pending', value: statCounts.pending },
                        { icon: '❌', label: 'Rejected', value: statCounts.rejected },
                    ].map((s, i) => (
                        <div className="bm-stat-card" key={i}>
                            <div className="bm-stat-icon">{s.icon}</div>
                            <div className="bm-stat-label">{s.label}</div>
                            <div className="bm-stat-value">{s.value}</div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="admin-tab-bar">
                    <button className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👤 User Management</button>
                    <button className={`admin-tab ${activeTab === 'branches' ? 'active' : ''}`} onClick={() => setActiveTab('branches')}>🏢 Branch Management</button>
                </div>

                {/* ── Users Tab ── */}
                {activeTab === 'users' && (
                    <div className="bm-section">
                        <h3 className="bm-section-title">Registered Users</h3>

                        {/* Filters */}
                        <div className="admin-filters">
                            <input className="admin-search" placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
                            <select className="admin-select" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                                <option value="all">All Roles</option>
                                {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                            </select>
                            <select className="admin-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                                <option value="all">All Statuses</option>
                                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>

                        <table className="table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Branch</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.length === 0 && (
                                    <tr><td colSpan={7} style={{ textAlign: 'center', color: '#90CAF9', padding: '1.5rem' }}>No users match your filters.</td></tr>
                                )}
                                {filteredUsers.map((u, i) => (
                                    <tr key={u.id}>
                                        <td>{i + 1}</td>
                                        <td style={{ fontWeight: 600, color: '#fff' }}>{u.name}</td>
                                        <td style={{ color: '#90CAF9', fontSize: '0.85rem' }}>{u.email}</td>
                                        <td>
                                            <span style={{ background: 'rgba(33,150,243,0.15)', color: '#90CAF9', padding: '0.2rem 0.7rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 600 }}>
                                                {u.role?.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td>{u.branch?.name || '—'}</td>
                                        <td><StatusBadge status={u.status} /></td>
                                        <td>
                                            <div className="action-row">
                                                {u.status === 'pending' && (
                                                    <button className="btn-success" onClick={() => handleApprove(u.id)}>✅ Approve</button>
                                                )}
                                                {u.status === 'approved' && (
                                                    <button className="btn-danger" style={{ fontSize: '0.78rem', padding: '0.35rem 0.8rem' }} onClick={() => handleReject(u.id)}>🚫 Revoke</button>
                                                )}
                                                {u.status === 'rejected' && (
                                                    <button className="btn-success" style={{ fontSize: '0.78rem', padding: '0.35rem 0.8rem' }} onClick={() => handleApprove(u.id)}>↩ Restore</button>
                                                )}
                                                <button className="btn-edit" onClick={() => { setEditUser(u); setEditRole(u.role); setEditBranch(u.branch_id || ''); setEditStatus(u.status); }}>✏️ Edit</button>
                                                <button className="btn-reset" onClick={() => { setResetModal({ id: u.id, name: u.name }); setNewPassword(''); setConfirmPassword(''); }}>🔑 Reset Pwd</button>
                                                <button className="btn-del" onClick={() => handleDelete(u.id, u.name)}>🗑️</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ── Branches Tab ── */}
                {activeTab === 'branches' && (
                    <div className="bm-section">
                        <h3 className="bm-section-title">Branch Management</h3>
                        <form onSubmit={handleCreateBranch} className="branch-form">
                            <input className="admin-search" type="text" placeholder="New branch name..." value={newBranchName} onChange={e => setNewBranchName(e.target.value)} required />
                            <button type="submit" className="btn-primary">+ Create Branch</button>
                        </form>
                        <table className="table">
                            <thead><tr><th>ID</th><th>Branch Name</th><th>Status</th></tr></thead>
                            <tbody>
                                {branches.map(b => (
                                    <tr key={b.id}>
                                        <td>#{b.id}</td>
                                        <td style={{ fontWeight: 600, color: '#fff' }}>{b.name}</td>
                                        <td><StatusBadge status={b.status || 'approved'} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ── Password Reset Modal ── */}
            {resetModal && (
                <div className="modal-overlay" onClick={() => setResetModal(null)}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>
                        <h2 className="modal-title">🔑 Reset Password</h2>
                        <p className="modal-sub">Setting new password for <strong>{resetModal.name}</strong></p>
                        <div className="modal-field">
                            <label>New Password</label>
                            <div className="pwd-wrap">
                                <input type={showPwd ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters..." />
                                <button type="button" className="show-pwd" onClick={() => setShowPwd(p => !p)}>{showPwd ? '🙈' : '👁️'}</button>
                            </div>
                        </div>
                        <div className="modal-field">
                            <label>Confirm Password</label>
                            <input type={showPwd ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat password..." />
                        </div>
                        <div className="modal-actions">
                            <button className="btn-primary" onClick={handleResetPassword}>Reset Password</button>
                            <button className="btn-cancel" onClick={() => setResetModal(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Edit User Modal ── */}
            {editUser && (
                <div className="modal-overlay" onClick={() => setEditUser(null)}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>
                        <h2 className="modal-title">✏️ Edit User</h2>
                        <p className="modal-sub">{editUser.name} · {editUser.email}</p>
                        <div className="modal-field">
                            <label>Role</label>
                            <select value={editRole} onChange={e => setEditRole(e.target.value)}>
                                {ROLES.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                            </select>
                        </div>
                        <div className="modal-field">
                            <label>Branch</label>
                            <select value={editBranch} onChange={e => setEditBranch(e.target.value)}>
                                <option value="">— No Branch —</option>
                                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </div>
                        <div className="modal-field">
                            <label>Status</label>
                            <select value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div className="modal-actions">
                            <button className="btn-primary" onClick={handleEditSave}>Save Changes</button>
                            <button className="btn-cancel" onClick={() => setEditUser(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
