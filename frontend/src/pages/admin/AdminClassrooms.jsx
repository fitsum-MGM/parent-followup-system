import React, { useState, useMemo } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Building2, Plus, RefreshCw, UserCheck, Trash2 } from 'lucide-react';

function AdminClassrooms() {
    const { data: rooms = [], isLoading: loadingRooms, refetch } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: teachersData = [], isLoading: loadingTeachers, refetch: refetchTeachers } = useFetchData(['users'], '/users/list/');
    const { data: assignmentsData = [], isLoading: loadingAssign, refetch: refetchAssign } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');
    const teachers = teachersData.filter(u => u.role === 'TEACHER');
    const { mutate: createRoom } = useCreateData('/academics/classrooms/', ['classrooms']);
    const { mutate: createAssignment } = useCreateData('/academics/teacher-assignments/', ['teacher-assignments']);

    const [form, setForm] = useState({ name: '', grade_level: '', section: '', homeroom_teacher: '', capacity: 50, academic_year: '2025/26' });
    const [assignForm, setAssignForm] = useState({ teacher: '', classroom: '', role: 'HOMEROOM', subject: '' });
    const [msg, setMsg] = useState('');
    const [assignMsg, setAssignMsg] = useState('');
    const [tab, setTab] = useState('classrooms'); // 'classrooms' | 'assignments'

    const submit = () => {
        // Build payload, only include homeroom_teacher if selected
        const payload = { ...form };
        if (!payload.homeroom_teacher) delete payload.homeroom_teacher;
        else payload.homeroom_teacher = parseInt(payload.homeroom_teacher);

        createRoom(payload, {
            onSuccess: () => { setMsg('✅ Classroom created!'); setForm({ name: '', grade_level: '', section: '', homeroom_teacher: '', capacity: 50, academic_year: '2025/26' }); setTimeout(() => setMsg(''), 4000); },
            onError: (err) => {
                const data = err?.response?.data;
                if (data) {
                    const messages = Object.entries(data).map(([field, errors]) => {
                        const errStr = Array.isArray(errors) ? errors.join(', ') : errors;
                        return `${field}: ${errStr}`;
                    });
                    setMsg(`❌ ${messages.join(' | ')}`);
                } else {
                    setMsg('❌ Error creating classroom.');
                }
                setTimeout(() => setMsg(''), 6000);
            }
        });
    };

    const submitAssignment = () => {
        if (!assignForm.teacher || !assignForm.classroom || !assignForm.role) {
            setAssignMsg('❌ Please fill all required fields.'); setTimeout(() => setAssignMsg(''), 3000); return;
        }
        if (assignForm.role === 'COURSE' && !assignForm.subject) {
            setAssignMsg('❌ Course teachers must have a subject assigned.'); setTimeout(() => setAssignMsg(''), 3000); return;
        }
        const payload = {
            teacher: parseInt(assignForm.teacher),
            classroom: parseInt(assignForm.classroom),
            role: assignForm.role,
        };
        if (assignForm.role === 'COURSE' && assignForm.subject) {
            payload.subject = parseInt(assignForm.subject);
        }
        createAssignment(payload, {
            onSuccess: () => {
                setAssignMsg('✅ Teacher assigned!');
                setAssignForm({ teacher: '', classroom: '', role: 'HOMEROOM', subject: '' });
                refetchAssign();
            },
            onError: (err) => {
                const detail = err?.response?.data?.detail || err?.response?.data?.non_field_errors?.[0] || 'Error creating assignment.';
                setAssignMsg(`❌ ${detail}`);
            }
        });
        setTimeout(() => setAssignMsg(''), 5000);
    };

    const deleteAssignment = async (id) => {
        try {
            await api.delete(`/academics/teacher-assignments/${id}/`);
            setAssignMsg('✅ Assignment removed.');
            refetchAssign();
        } catch {
            setAssignMsg('❌ Error removing assignment.');
        }
        setTimeout(() => setAssignMsg(''), 3000);
    };

    const roleLabel = { HOMEROOM: '🏠 Homeroom', COURSE: '📚 Course' };
    const roleBg = {
        HOMEROOM: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        COURSE: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 sm:gap-4 mb-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Classrooms & Assignments</h2>
                <button onClick={() => { refetch(); refetchTeachers(); refetchAssign(); }} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                    <RefreshCw size={18} className={(loadingRooms || loadingTeachers || loadingAssign) ? "animate-spin" : ""} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-6">Manage classrooms, homeroom teachers and course teacher assignments.</p>

            {/* Tab bar */}
            <div className="flex gap-2 mb-6">
                {[{ id: 'classrooms', label: '🏫 Classrooms' }, { id: 'assignments', label: '👨‍🏫 Teacher Assignments' }].map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${tab === t.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'classrooms' && (
                <>
                    {msg && <StatusMsg msg={msg} />}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Create Classroom</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4 items-end">
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Room Name</label>
                                <input className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="e.g. 9A" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Grade Level</label>
                                <input list="grade-options" className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="Select or type..." value={form.grade_level} onChange={e => setForm(p => ({ ...p, grade_level: e.target.value }))} />
                                <datalist id="grade-options">{[...Array(12)].map((_, i) => <option key={i} value={`Grade ${i + 1}`} />)}</datalist>
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Section</label>
                                <input list="section-options" className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="Select or type..." value={form.section} onChange={e => setForm(p => ({ ...p, section: e.target.value }))} />
                                <datalist id="section-options">{['A', 'B', 'C', 'D', 'E'].map(s => <option key={s} value={s} />)}</datalist>
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Capacity</label>
                                <input type="number" className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="50" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: +e.target.value }))} />
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Homeroom Teacher</label>
                                <select className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium" value={form.homeroom_teacher} onChange={e => setForm(p => ({ ...p, homeroom_teacher: e.target.value }))}>
                                    <option value="">No Teacher assigned</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                                </select>
                            </div>
                            <button onClick={submit} className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl h-[48px] font-bold hover:shadow-lg hover:shadow-indigo-500/20 transition-all sm:col-span-2 lg:col-span-1"><Plus size={18} /> Add</button>
                        </div>
                    </div>
                    {loadingRooms ? <Spinner /> : rooms.length === 0 ? <Empty icon={<Building2 size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No classrooms created yet." /> :
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
                            <table className="w-full text-sm text-left whitespace-nowrap">
                                <thead><tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs uppercase tracking-wider">
                                    <th className="p-4 sm:p-5">Name</th><th className="p-4 sm:p-5">Grade</th><th className="p-4 sm:p-5">Section</th><th className="p-4 sm:p-5">Teacher</th><th className="p-4 sm:p-5">Capacity</th><th className="p-4 sm:p-5">Students</th>
                                </tr></thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">{rooms.map(r => (
                                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                        <td className="p-4 sm:p-5 text-slate-800 dark:text-white font-bold">{r.name}</td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300">{r.grade_level}</td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300">{r.section}</td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300 font-medium">
                                            {r.homeroom_teacher ? (teachers.find(t => t.id === r.homeroom_teacher)?.first_name + ' ' + teachers.find(t => t.id === r.homeroom_teacher)?.last_name) : (r.homeroom_teacher_name || '—')}
                                        </td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300">{r.capacity}</td>
                                        <td className="p-4 sm:p-5"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold">{r.student_count || 0}</span></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    }
                </>
            )}

            {tab === 'assignments' && (
                <>
                    {assignMsg && <StatusMsg msg={assignMsg} />}

                    {/* Create Assignment Form */}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-2"><UserCheck size={20} className="text-emerald-500" /> Assign Teacher to Class</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Homeroom (name caller) teachers can take attendance. Course teachers can only file grades for their subject.</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 items-end">
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Teacher</label>
                                <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium"
                                    value={assignForm.teacher} onChange={e => setAssignForm(p => ({ ...p, teacher: e.target.value }))}>
                                    <option value="">Select teacher...</option>
                                    {teachers.map(t => <option key={t.id} value={t.id}>{t.first_name} {t.last_name}</option>)}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Classroom</label>
                                <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium"
                                    value={assignForm.classroom} onChange={e => setAssignForm(p => ({ ...p, classroom: e.target.value }))}>
                                    <option value="">Select classroom...</option>
                                    {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.grade_level})</option>)}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Role</label>
                                <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium"
                                    value={assignForm.role} onChange={e => setAssignForm(p => ({ ...p, role: e.target.value, subject: '' }))}>
                                    <option value="HOMEROOM">🏠 Homeroom (Name Caller)</option>
                                    <option value="COURSE">📚 Course Teacher</option>
                                </select>
                            </div>
                            {assignForm.role === 'COURSE' && (
                                <div className="flex flex-col gap-1">
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Subject</label>
                                    <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium"
                                        value={assignForm.subject} onChange={e => setAssignForm(p => ({ ...p, subject: e.target.value }))}>
                                        <option value="">Select subject...</option>
                                        {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <button onClick={submitAssignment} className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl py-3 font-bold hover:shadow-lg hover:shadow-emerald-500/20 transition-all">
                                <Plus size={18} /> Assign
                            </button>
                        </div>
                    </div>

                    {/* Assignments Table */}
                    {loadingAssign ? <Spinner /> : assignmentsData.length === 0 ? <Empty msg="No teacher assignments yet. Create one above." /> : (
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
                            <table className="w-full text-sm text-left whitespace-nowrap">
                                <thead><tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] sm:text-xs uppercase tracking-wider">
                                    <th className="p-4 sm:p-5">Teacher</th><th className="p-4 sm:p-5">Classroom</th><th className="p-4 sm:p-5">Role</th><th className="p-4 sm:p-5">Subject</th><th className="p-4 sm:p-5">Status</th><th className="p-4 sm:p-5">Actions</th>
                                </tr></thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">{assignmentsData.map(a => (
                                    <tr key={a.id} className={`hover:bg-slate-50 dark:hover:bg-white/5 transition ${!a.is_active ? 'opacity-50' : ''}`}>
                                        <td className="p-4 sm:p-5 text-slate-800 dark:text-white font-bold">{a.teacher_name}</td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300">{a.classroom_name}</td>
                                        <td className="p-4 sm:p-5">
                                            <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold border ${roleBg[a.role] || ''}`}>
                                                {roleLabel[a.role] || a.role}
                                            </span>
                                        </td>
                                        <td className="p-4 sm:p-5 text-slate-600 dark:text-slate-300">{a.subject_name || '—'}</td>
                                        <td className="p-4 sm:p-5">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${a.is_active ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300'}`}>
                                                {a.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="p-4 sm:p-5">
                                            <button onClick={() => deleteAssignment(a.id)} className="p-2 rounded-xl bg-red-50 dark:bg-red-500/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/40 transition-all" title="Remove">
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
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

export default AdminClassrooms;
