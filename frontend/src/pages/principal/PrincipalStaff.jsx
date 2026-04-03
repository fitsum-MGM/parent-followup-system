import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import api from '../../api';
import { Users, Search, Mail, Phone, Shield, ShieldOff, Filter, UserCheck, Plus, Trash2 } from 'lucide-react';

function PrincipalStaff({ users }) {
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [tab, setTab] = useState('staff'); // 'staff' | 'assignments'

    // Assignment data
    const { data: assignmentsData = [], isLoading: loadingAssign, refetch: refetchAssign } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const { data: rooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');
    const { mutate: createAssignment } = useCreateData('/academics/teacher-assignments/', ['teacher-assignments']);

    const [assignForm, setAssignForm] = useState({ teacher: '', classroom: '', role: 'HOMEROOM', subject: '' });
    const [assignMsg, setAssignMsg] = useState('');

    const staffRoles = ['TEACHER', 'DEPARTMENT_HEAD', 'LIBRARIAN', 'REGISTRAR'];
    const allStaff = users.filter(u => staffRoles.includes(u.role));
    const teachers = users.filter(u => u.role === 'TEACHER');

    const filtered = useMemo(() => {
        return allStaff.filter(u => {
            const matchSearch = search === '' || `${u.first_name} ${u.last_name} ${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase());
            const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
            return matchSearch && matchRole;
        });
    }, [allStaff, search, roleFilter]);

    const roleColors = {
        TEACHER: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
        DEPARTMENT_HEAD: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
        LIBRARIAN: 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
        REGISTRAR: 'bg-sky-50 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-500/20',
    };

    const avatarColors = ['from-indigo-500 to-purple-600', 'from-emerald-500 to-teal-600', 'from-amber-500 to-orange-600', 'from-rose-500 to-pink-600', 'from-blue-500 to-cyan-600'];

    const roleBg = {
        HOMEROOM: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        COURSE: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
    };
    const roleLabel = { HOMEROOM: '🏠 Homeroom', COURSE: '📚 Course' };

    const submitAssignment = () => {
        if (!assignForm.teacher || !assignForm.classroom) {
            setAssignMsg('❌ Please fill all required fields.'); setTimeout(() => setAssignMsg(''), 3000); return;
        }
        if (assignForm.role === 'COURSE' && !assignForm.subject) {
            setAssignMsg('❌ Course teachers must have a subject.'); setTimeout(() => setAssignMsg(''), 3000); return;
        }
        const payload = { teacher: parseInt(assignForm.teacher), classroom: parseInt(assignForm.classroom), role: assignForm.role };
        if (assignForm.role === 'COURSE' && assignForm.subject) payload.subject = parseInt(assignForm.subject);
        createAssignment(payload, {
            onSuccess: () => { setAssignMsg('✅ Teacher assigned!'); setAssignForm({ teacher: '', classroom: '', role: 'HOMEROOM', subject: '' }); refetchAssign(); },
            onError: (err) => { setAssignMsg(`❌ ${err?.response?.data?.detail || 'Error.'}`); }
        });
        setTimeout(() => setAssignMsg(''), 5000);
    };

    const deleteAssignment = async (id) => {
        try { await api.delete(`/academics/teacher-assignments/${id}/`); setAssignMsg('✅ Removed.'); refetchAssign(); }
        catch { setAssignMsg('❌ Error.'); }
        setTimeout(() => setAssignMsg(''), 3000);
    };

    return (
        <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2 flex items-center gap-3"><Users className="text-emerald-500" size={28} /> Staff & Assignments</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Manage staff directory and teacher class assignments — {allStaff.length} members.</p>

            {/* Tab bar */}
            <div className="flex gap-2 mb-6">
                {[{ id: 'staff', label: '👥 Staff Directory' }, { id: 'assignments', label: '👨‍🏫 Teacher Assignments' }].map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === t.id ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-amber-500/40'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'staff' && (
                <>
                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        {staffRoles.map(r => (
                            <div key={r} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 text-center">
                                <div className="text-2xl font-black text-slate-800 dark:text-white">{allStaff.filter(u => u.role === r).length}</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">{r.replace('_', ' ')}</div>
                            </div>
                        ))}
                    </div>

                    {/* Search & Filter */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" placeholder="Search staff by name, username, email..." value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        <div className="flex gap-2">
                            {['ALL', ...staffRoles].map(r => (
                                <button key={r} onClick={() => setRoleFilter(r)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${roleFilter === r ? 'bg-amber-500 text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10'}`}>
                                    {r === 'ALL' ? 'All' : r === 'DEPARTMENT_HEAD' ? 'Dept Head' : r.charAt(0) + r.slice(1).toLowerCase()}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Staff List */}
                    <div className="space-y-3">
                        {filtered.length === 0 ? <p className="text-center py-10 text-slate-500 dark:text-slate-400 font-medium">No staff members match your search.</p> :
                            filtered.map((u, i) => (
                                <div key={u.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex items-center gap-4 hover:border-amber-500/30 transition-all">
                                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white font-black text-lg flex-shrink-0`}>
                                        {(u.first_name?.[0] || u.username[0]).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-slate-800 dark:text-white font-bold truncate">{u.first_name} {u.last_name}</p>
                                        <p className="text-slate-500 dark:text-slate-500 text-xs truncate">@{u.username}{u.department ? ` • ${u.department}` : ''}</p>
                                    </div>
                                    <div className="hidden sm:flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs">
                                        {u.email && <span className="flex items-center gap-1"><Mail size={12} /> {u.email}</span>}
                                        {u.phone_number && <span className="flex items-center gap-1"><Phone size={12} /> {u.phone_number}</span>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {u.is_active ? <Shield size={14} className="text-emerald-500" /> : <ShieldOff size={14} className="text-red-500" />}
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${roleColors[u.role] || 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                                            {u.role === 'DEPARTMENT_HEAD' ? 'DEPT HEAD' : u.role}
                                        </span>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </>
            )}

            {tab === 'assignments' && (
                <>
                    {assignMsg && <div className={`mb-4 px-4 py-2.5 rounded-2xl text-sm font-medium ${assignMsg.startsWith('✅') ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30' : 'bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-500/30'}`}>{assignMsg}</div>}

                    <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-2"><UserCheck size={20} className="text-amber-500" /> Assign Teacher</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Homeroom = name caller (attendance). Course = subject teacher (grades only).</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Teacher</label>
                                <select className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-800 dark:text-white"
                                    value={assignForm.teacher} onChange={e => setAssignForm(p => ({ ...p, teacher: e.target.value }))}>
                                    <option value="">Select...</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Classroom</label>
                                <select className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-800 dark:text-white"
                                    value={assignForm.classroom} onChange={e => setAssignForm(p => ({ ...p, classroom: e.target.value }))}>
                                    <option value="">Select...</option>
                                    {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.grade_level})</option>)}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Role</label>
                                <select className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-800 dark:text-white"
                                    value={assignForm.role} onChange={e => setAssignForm(p => ({ ...p, role: e.target.value, subject: '' }))}>
                                    <option value="HOMEROOM">🏠 Homeroom</option>
                                    <option value="COURSE">📚 Course</option>
                                </select>
                            </div>
                            {assignForm.role === 'COURSE' && (
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Subject</label>
                                    <select className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-800 dark:text-white"
                                        value={assignForm.subject} onChange={e => setAssignForm(p => ({ ...p, subject: e.target.value }))}>
                                        <option value="">Select...</option>
                                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <button onClick={submitAssignment} className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl py-3 font-bold hover:shadow-lg transition-all">
                                <Plus size={18} /> Assign
                            </button>
                        </div>
                    </div>

                    {loadingAssign ? <Spinner /> : assignmentsData.length === 0 ?
                        <p className="text-center py-8 text-slate-500">No assignments yet.</p> : (
                            <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden overflow-x-auto">
                                <table className="w-full text-sm text-left whitespace-nowrap">
                                    <thead><tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        <th className="p-4">Teacher</th><th className="p-4">Classroom</th><th className="p-4">Role</th><th className="p-4">Subject</th><th className="p-4">Status</th><th className="p-4">Actions</th>
                                    </tr></thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">{assignmentsData.map(a => (
                                        <tr key={a.id} className={`hover:bg-slate-50 dark:hover:bg-white/5 ${!a.is_active ? 'opacity-50' : ''}`}>
                                            <td className="p-4 text-slate-800 dark:text-white font-bold">{a.teacher_name}</td>
                                            <td className="p-4 text-slate-600 dark:text-slate-300">{a.classroom_name}</td>
                                            <td className="p-4"><span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${roleBg[a.role]}`}>{roleLabel[a.role]}</span></td>
                                            <td className="p-4 text-slate-600 dark:text-slate-300">{a.subject_name || '—'}</td>
                                            <td className="p-4"><span className={`px-2 py-1 rounded-full text-[10px] font-bold ${a.is_active ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600' : 'bg-red-50 dark:bg-red-500/20 text-red-600'}`}>{a.is_active ? 'Active' : 'Inactive'}</span></td>
                                            <td className="p-4"><button onClick={() => deleteAssignment(a.id)} className="p-2 rounded-xl bg-red-50 dark:bg-red-500/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/40 transition-all"><Trash2 size={14} /></button></td>
                                        </tr>
                                    ))}</tbody>
                                </table>
                            </div>
                        )}
                </>
            )}
        </div>
    );
}

export default PrincipalStaff;
