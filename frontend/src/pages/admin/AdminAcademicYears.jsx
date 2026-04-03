import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { CalendarDays, Plus, Edit2, Trash2, ChevronDown, ChevronUp, Star, Check, X, BookOpen, Users, Clock } from 'lucide-react';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/AdminHelpers';

function AdminAcademicYears() {
    const { data: years = [], isLoading: loading } = useFetchData(['academicYears'], '/academics/academic-years/');
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { data: timetable = [] } = useFetchData(['timetable'], '/academics/timetable/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');

    const { mutate: createYear } = useCreateData('/academics/academic-years/', ['academicYears']);
    const { mutate: updateYear } = useUpdateData('/academics/academic-years/', ['academicYears']);
    const { mutate: deleteYear } = useDeleteData(id => `/academics/academic-years/${id}/`, ['academicYears']);

    const [form, setForm] = useState({ name: '', start_date: '', end_date: '', is_current: false });
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [expanded, setExpanded] = useState({});
    const [msg, setMsg] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null);

    const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

    const submit = () => {
        if (!form.name || !form.start_date || !form.end_date) return showMsg('❌ Please fill all fields.');
        createYear(form, {
            onSuccess: () => { showMsg('✅ Academic year created!'); setForm({ name: '', start_date: '', end_date: '', is_current: false }); },
            onError: () => showMsg('❌ Error creating year.')
        });
    };

    const saveEdit = (id) => {
        updateYear({ id, ...editForm }, {
            onSuccess: () => { showMsg('✅ Academic year updated!'); setEditId(null); },
            onError: () => showMsg('❌ Error updating year.')
        });
    };

    const handleDelete = (id) => {
        deleteYear(id, {
            onSuccess: () => { showMsg('✅ Deleted.'); setConfirmDelete(null); },
            onError: () => showMsg('❌ Error deleting year.')
        });
    };

    const getDuration = (start, end) => {
        if (!start || !end) return 0;
        const diff = new Date(end) - new Date(start);
        return Math.round(diff / (1000 * 60 * 60 * 24));
    };

    const getProgress = (start, end) => {
        if (!start || !end) return 0;
        const now = new Date();
        const s = new Date(start);
        const e = new Date(end);
        if (now < s) return 0;
        if (now > e) return 100;
        return Math.round(((now - s) / (e - s)) * 100);
    };

    const toggleExpand = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 mb-1">
                <CalendarDays className="text-indigo-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Academic Years</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6">Manage school year cycles — track planned and completed academic periods for Tana Hayk School.</p>

            {msg && <StatusMsg msg={msg} />}

            {/* Create Form */}
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Plus size={18} className="text-indigo-500" /> Add Academic Year</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Year Name</label>
                        <input className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 font-medium" placeholder="e.g. 2025/26" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Start Date</label>
                        <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">End Date</label>
                        <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium" value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} />
                    </div>
                    <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium text-sm py-3 cursor-pointer">
                        <input type="checkbox" checked={form.is_current} onChange={e => setForm(p => ({ ...p, is_current: e.target.checked }))} className="w-4 h-4 rounded accent-indigo-600" />
                        Mark as Current
                    </label>
                    <button onClick={submit} className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold py-3 hover:shadow-lg hover:shadow-indigo-500/20 transition-all sm:col-span-2 lg:col-span-1">
                        <Plus size={18} /> Add Year
                    </button>
                </div>
            </div>

            {/* Year Cards */}
            {loading ? <Spinner /> : years.length === 0 ? (
                <Empty icon={<CalendarDays size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No academic years found. Add one above." />
            ) : (
                <div className="space-y-4">
                    {years.map(y => {
                        const isEditing = editId === y.id;
                        const isExpanded = expanded[y.id];
                        const progress = getProgress(y.start_date, y.end_date);
                        const duration = getDuration(y.start_date, y.end_date);
                        const daysLeft = getDuration(new Date().toISOString().split('T')[0], y.end_date);

                        return (
                            <div key={y.id} className={`bg-white dark:bg-slate-900/60 backdrop-blur-xl border rounded-2xl shadow-xl transition-all duration-300 ${y.is_current ? 'border-indigo-400/50 dark:border-indigo-500/40' : 'border-slate-200 dark:border-white/10'}`}>
                                {/* Header */}
                                <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <input className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium" value={editForm.name || ''} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} placeholder="Year name" />
                                                <input type="date" className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium" value={editForm.start_date || ''} onChange={e => setEditForm(p => ({ ...p, start_date: e.target.value }))} />
                                                <input type="date" className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium" value={editForm.end_date || ''} onChange={e => setEditForm(p => ({ ...p, end_date: e.target.value }))} />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <p className="text-slate-800 dark:text-white font-bold text-xl">{y.name}</p>
                                                    {y.is_current && (
                                                        <span className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-bold border border-indigo-200 dark:border-indigo-500/30">
                                                            <Star size={10} fill="currentColor" /> Current Year
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                                                    {y.start_date} → {y.end_date}
                                                    <span className="ml-3 text-slate-400 dark:text-slate-600">• {duration} days total</span>
                                                    {daysLeft > 0 && daysLeft < duration && <span className="ml-3 text-amber-500 font-medium">• {daysLeft} days left</span>}
                                                    {daysLeft <= 0 && y.end_date && <span className="ml-3 text-emerald-500 font-medium">• Completed</span>}
                                                </p>
                                                {/* Progress Bar */}
                                                {y.start_date && y.end_date && (
                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                                            <div className={`h-full rounded-full transition-all ${progress >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`} style={{ width: `${Math.min(progress, 100)}%` }} />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-slate-400">{Math.min(progress, 100)}%</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {isEditing ? (
                                            <>
                                                <button onClick={() => saveEdit(y.id)} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all"><Check size={14} /> Save</button>
                                                <button onClick={() => setEditId(null)} className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"><X size={14} /> Cancel</button>
                                            </>
                                        ) : (
                                            <>
                                                {!y.is_current && (
                                                    <button onClick={() => { updateYear({ id: y.id, is_current: true }, { onSuccess: () => showMsg('✅ Set as current year!') }); }} className="px-3 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold border border-indigo-100 dark:border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-all whitespace-nowrap">Set Current</button>
                                                )}
                                                <button onClick={() => { setEditId(y.id); setEditForm({ name: y.name, start_date: y.start_date, end_date: y.end_date, is_current: y.is_current }); }} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 rounded-xl transition-all"><Edit2 size={16} /></button>
                                                <button onClick={() => setConfirmDelete(y.id)} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                                                <button onClick={() => toggleExpand(y.id)} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 rounded-xl transition-all">{isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Expanded Detail Panel */}
                                {isExpanded && !isEditing && (
                                    <div className="border-t border-slate-100 dark:border-white/5 px-5 sm:px-6 py-5">
                                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-4">School Period Overview</h4>
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                            {[
                                                { label: 'Students Enrolled', value: students.length, icon: <Users size={18} className="text-blue-500" />, color: 'text-blue-600 dark:text-blue-400' },
                                                { label: 'Subjects Offered', value: subjects.length, icon: <BookOpen size={18} className="text-purple-500" />, color: 'text-purple-600 dark:text-purple-400' },
                                                { label: 'Timetable Entries', value: timetable.length, icon: <Clock size={18} className="text-amber-500" />, color: 'text-amber-600 dark:text-amber-400' },
                                                { label: 'Duration (Days)', value: duration, icon: <CalendarDays size={18} className="text-emerald-500" />, color: 'text-emerald-600 dark:text-emerald-400' },
                                            ].map(({ label, value, icon, color }) => (
                                                <div key={label} className="bg-slate-50 dark:bg-white/5 rounded-xl p-4 border border-slate-100 dark:border-white/5">
                                                    <div className="flex items-center gap-2 mb-2">{icon}<span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</span></div>
                                                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="mt-4 p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/20">
                                            <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                                                📅 This academic period runs from <strong>{y.start_date}</strong> to <strong>{y.end_date}</strong> —
                                                a total of <strong>{duration} school days</strong>.
                                                {progress >= 100 ? ' This year has been completed.' : progress > 0 ? ` Currently ${progress}% through the year.` : ' This year has not started yet.'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Delete Confirmation */}
                                {confirmDelete === y.id && (
                                    <div className="border-t border-red-100 dark:border-red-500/20 px-5 sm:px-6 py-4 bg-red-50 dark:bg-red-500/10 rounded-b-2xl">
                                        <p className="text-sm font-bold text-red-700 dark:text-red-300 mb-3">Are you sure you want to delete <strong>{y.name}</strong>? This cannot be undone.</p>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleDelete(y.id)} className="px-4 py-2 bg-red-500 text-white rounded-xl text-xs font-bold hover:bg-red-600 transition-all">Yes, Delete</button>
                                            <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/10 transition-all">Cancel</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default AdminAcademicYears;
