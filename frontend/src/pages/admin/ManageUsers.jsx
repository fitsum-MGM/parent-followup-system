import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Search, Plus, UserPlus, GraduationCap, Eye, Trash2, Ban, Edit, CheckCircle, RefreshCw } from 'lucide-react';

const DEPARTMENTS = [
    'Natural Science',
    'Social Science',
    'Mathematics',
    'Languages',
    'Aesthetics',
    'Information Technology',
    'Physical Education',
    'Other'
];

function ManageUsers() {
    const { data: users = [], isLoading: loading, refetch } = useFetchData(['users'], '/users/list/');
    const createUser = useCreateData('/users/list/', ['users']);
    const deleteUser = useDeleteData(id => `/users/list/${id}/`, ['users']);
    const updateUser = useUpdateData(id => `/users/list/${id}/`, ['users']);
    const [search, setSearch] = useState('');
    const [rf, setRf] = useState('ALL');
    const [showModal, setShowModal] = useState(false);
    const [detailModal, setDetailModal] = useState(null);
    const [editModal, setEditModal] = useState(null);
    const [form, setForm] = useState({ first_name: '', last_name: '', username: '', email: '', password: '', phone_number: '', role: 'TEACHER', department: '' });
    const [createError, setCreateError] = useState('');

    const filtered = users.filter(u => (u.username + u.email + (u.first_name || '') + (u.last_name || '')).toLowerCase().includes(search.toLowerCase()) && (rf === 'ALL' || u.role === rf));

    const handleDelete = async (id, role) => {
        if (role === 'ADMIN') {
            alert("You cannot delete an Administrator account.");
            return;
        }
        if (window.confirm("Are you sure you want to delete this user? This cannot be undone.")) {
            await deleteUser.mutateAsync(id);
        }
    };

    const toggleSuspend = async (u) => {
        if (u.role === 'ADMIN') {
            alert("You cannot suspend an Administrator account.");
            return;
        }
        if (window.confirm(`Are you sure you want to ${u.is_active ? 'suspend' : 'activate'} this user?`)) {
            await updateUser.mutateAsync({ id: u.id, is_active: !u.is_active });
        }
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        try {
            await updateUser.mutateAsync(editModal);
            setEditModal(null);
        } catch (err) {
            console.error("Failed to update user", err);
        }
    };

    const openEditModal = (u) => {
        setEditModal({
            id: u.id,
            first_name: u.first_name,
            last_name: u.last_name,
            username: u.username,
            email: u.email,
            phone_number: u.phone_number,
            role: u.role,
            department: u.department || '',
            bio: u.bio || ''
        });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setCreateError('');
        try {
            await createUser.mutateAsync(form);
            setShowModal(false);
            setForm({ first_name: '', last_name: '', username: '', email: '', password: '', phone_number: '', role: 'TEACHER', department: '' });
        } catch (err) {
            const data = err?.response?.data;
            if (data) {
                // Extract field errors from DRF response
                const messages = Object.entries(data).map(([field, errors]) => {
                    const errStr = Array.isArray(errors) ? errors.join(', ') : errors;
                    return `${field}: ${errStr}`;
                });
                setCreateError(messages.join(' | '));
            } else {
                setCreateError('Failed to create user. Please try again.');
            }
        }
    };

    const navigate = useNavigate();

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-10">
                <div className="flex items-center gap-3 sm:gap-4">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">User Management</h2>
                    <span className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full whitespace-nowrap">{users.length} registered</span>
                    <button onClick={() => refetch()} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <button onClick={() => navigate('/registrar')} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-2xl text-xs font-black tracking-widest uppercase bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 transition-all">
                        <GraduationCap size={16} /> Enroll Student
                    </button>
                    <button onClick={() => setShowModal(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-2xl text-xs font-black tracking-widest uppercase bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all">
                        <UserPlus size={16} /> Create User
                    </button>
                </div>
            </div>
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium shadow-sm" placeholder="Search by name, email, username…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {['ALL', 'ADMIN', 'TEACHER', 'PARENT', 'STUDENT'].map(r => (
                        <button key={r} onClick={() => setRf(r)} className={`px-5 py-2.5 rounded-2xl text-[11px] font-bold tracking-widest uppercase transition-all ${rf === r ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-transparent dark:border-white/10' : 'bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white'}`}>{r}</button>
                    ))}
                </div>
            </div>
            {loading ? <Spinner /> : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5 text-sm text-slate-500 dark:text-slate-300 font-medium tracking-wide">Showing <b className="text-slate-800 dark:text-white">{filtered.length}</b> of <b className="text-slate-800 dark:text-white">{users.length}</b> users</div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead><tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5 whitespace-nowrap">
                                {['User', 'Username / Email', 'Role', 'Phone', 'Actions'].map(h => <th key={h} className="p-4 sm:p-5 text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>)}
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {filtered.length === 0 ? <tr><td colSpan={4}><Empty msg="No users match your search." /></td></tr>
                                    : filtered.map((u, i) => (
                                        <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors duration-200">
                                            <td className="p-4 sm:p-5">
                                                <div className="flex items-center gap-3 sm:gap-4">
                                                    <Avatar name={u.first_name || u.username} i={i} />
                                                    <span className="font-bold text-slate-800 dark:text-white tracking-wide text-sm sm:text-base whitespace-nowrap truncate max-w-[120px] sm:max-w-[200px]">{u.first_name} {u.last_name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 sm:p-5">
                                                <div className="font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/50 px-2 py-1 sm:px-3 sm:py-1 rounded inline-block mb-1 text-xs sm:text-sm max-w-[100px] sm:max-w-none truncate">{u.username}</div>
                                                <div className="text-[10px] sm:text-xs text-slate-500 mt-1 max-w-[100px] sm:max-w-[200px] truncate">{u.email}</div>
                                            </td>
                                            <td className="p-4 sm:p-5"><span className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-widest uppercase border ${roleColors[u.role] || 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'}`}>{u.role}</span></td>
                                            <td className="p-4 sm:p-5 text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">{u.phone_number || '—'}</td>
                                            <td className="p-4 sm:p-5">
                                                <div className="flex gap-2">
                                                    <button onClick={() => setDetailModal(u)} className="p-2 bg-slate-100 dark:bg-white/5 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-colors"><Eye size={16} /></button>
                                                    <button onClick={() => openEditModal(u)} className="p-2 bg-slate-100 dark:bg-white/5 hover:bg-blue-100 dark:hover:bg-blue-500/20 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg transition-colors"><Edit size={16} /></button>
                                                    <button onClick={() => toggleSuspend(u)} className={`p-2 bg-slate-100 dark:bg-white/5 hover:bg-amber-100 dark:hover:bg-amber-500/20 rounded-lg transition-colors ${!u.is_active ? 'text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'} ${u.role === 'ADMIN' ? 'opacity-50 cursor-not-allowed' : ''}`} title={u.role === 'ADMIN' ? 'Cannot suspend Admin' : (u.is_active ? 'Suspend User' : 'Restore User')}>
                                                        {u.is_active ? <Ban size={16} /> : <CheckCircle size={16} className="text-emerald-500" />}
                                                    </button>
                                                    <button onClick={() => handleDelete(u.id, u.role)} className={`p-2 bg-slate-100 dark:bg-white/5 hover:bg-red-100 dark:hover:bg-red-500/20 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors ${u.role === 'ADMIN' ? 'opacity-50 cursor-not-allowed' : ''}`} title={u.role === 'ADMIN' ? 'Cannot delete Admin' : 'Delete User'}><Trash2 size={16} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create User Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl sm:rounded-3xl w-full max-w-xl p-5 sm:p-8 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                        <h3 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white mb-4 sm:mb-6 mt-1">Create New User</h3>

                        {createError && (
                            <div className="mb-4 p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-700 dark:text-red-300 text-xs font-medium">
                                ⚠️ {createError}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="space-y-3 sm:space-y-4">
                            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">First Name</label>
                                    <input required value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Abnet" />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Last Name</label>
                                    <input required value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Sisay" />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Username</label>
                                    <input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="abnet1" />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Password</label>
                                    <input required type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="••••••" />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Email</label>
                                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="user@email.com" />
                                </div>
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Phone</label>
                                    <input value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="0912345678" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Role</label>
                                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                    {['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD', 'TEACHER', 'LIBRARIAN', 'REGISTRAR', 'PARENT'].map(r => (
                                        <option key={r} value={r} className="bg-white dark:bg-slate-800">{r}</option>
                                    ))}
                                </select>
                            </div>

                            {(form.role === 'TEACHER' || form.role === 'DEPARTMENT_HEAD') && (
                                <div>
                                    <label className="block text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 sm:mb-2">Department</label>
                                    <select value={form.department || ''} onChange={e => setForm({ ...form, department: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                        <option value="" className="bg-white dark:bg-slate-800">Select Department...</option>
                                        {DEPARTMENTS.map(d => (
                                            <option key={d} value={d} className="bg-white dark:bg-slate-800">{d}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-slate-200 dark:border-white/10">
                                <button type="button" onClick={() => { setShowModal(false); setCreateError(''); }} className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl text-sm font-bold text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-center">Cancel</button>
                                <button type="submit" disabled={createUser.isPending} className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 text-center shadow-lg shadow-indigo-500/25">
                                    {createUser.isPending ? 'Saving...' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Detail User Modal */}
            {detailModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl w-full max-w-md p-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                        <div className="flex items-center gap-4 mb-6">
                            <Avatar name={detailModal.first_name || detailModal.username} size={64} />
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">{detailModal.first_name} {detailModal.last_name}</h3>
                                <p className="text-slate-500 dark:text-slate-400 font-medium">@{detailModal.username}</p>
                            </div>
                        </div>
                        <div className="space-y-4 text-sm bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-100 dark:border-white/5">
                            <div className="flex justify-between"><span className="text-slate-500">Role</span><span className="font-bold border px-2 py-0.5 rounded text-[10px] uppercase text-indigo-700 border-indigo-200">{detailModal.role}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Email</span><span className="font-semibold text-slate-800 dark:text-slate-200">{detailModal.email || '—'}</span></div>
                            {detailModal.department && <div className="flex justify-between"><span className="text-slate-500">Department</span><span className="font-semibold text-slate-800 dark:text-slate-200">{detailModal.department}</span></div>}
                            <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="font-semibold text-slate-800 dark:text-slate-200">{detailModal.phone_number || '—'}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Status</span><span className={`font-bold ${detailModal.is_active ? 'text-emerald-500' : 'text-rose-500'}`}>{detailModal.is_active ? 'Active' : 'Suspended'}</span></div>
                            <div className="flex justify-between"><span className="text-slate-500">Joined</span><span className="font-semibold text-slate-800 dark:text-slate-200">{new Date(detailModal.date_joined).toLocaleDateString()}</span></div>
                            {detailModal.bio && (
                                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5">
                                    <span className="block text-slate-500 mb-1">Bio</span>
                                    <p className="text-slate-700 dark:text-slate-300">{detailModal.bio}</p>
                                </div>
                            )}
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button onClick={() => setDetailModal(null)} className="px-6 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 dark:bg-white/5 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {editModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl w-full max-w-xl p-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-6">Edit User Data</h3>
                        <form onSubmit={handleEditSave} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">First Name</label>
                                    <input required value={editModal.first_name} onChange={e => setEditModal({ ...editModal, first_name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Last Name</label>
                                    <input required value={editModal.last_name} onChange={e => setEditModal({ ...editModal, last_name: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Email</label>
                                    <input type="email" value={editModal.email} onChange={e => setEditModal({ ...editModal, email: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Phone</label>
                                    <input value={editModal.phone_number} onChange={e => setEditModal({ ...editModal, phone_number: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            {(editModal.role === 'TEACHER' || editModal.role === 'DEPARTMENT_HEAD') && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 mt-2">Department</label>
                                    <select value={editModal.department || ''} onChange={e => setEditModal({ ...editModal, department: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                                        <option value="" className="bg-white dark:bg-slate-800">Select Department...</option>
                                        {DEPARTMENTS.map(d => (
                                            <option key={d} value={d} className="bg-white dark:bg-slate-800">{d}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 mt-2">Bio</label>
                                <textarea rows="2" value={editModal.bio} onChange={e => setEditModal({ ...editModal, bio: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                            </div>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/10">
                                <button type="button" onClick={() => setEditModal(null)} className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-center">Cancel</button>
                                <button type="submit" disabled={updateUser.isPending} className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all disabled:opacity-50 text-center shadow-lg shadow-blue-500/25">
                                    {updateUser.isPending ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageUsers;
