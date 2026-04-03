import React, { useState } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import {
    CalendarDays, Plus, Edit2, Trash2, ChevronDown, ChevronUp,
    Star, Check, X, BookOpen, Users, Clock, Target, Flag,
    CheckCircle2, Circle, AlertCircle, TrendingUp, Lightbulb, Flame
} from 'lucide-react';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/AdminHelpers';

/* ─────────────────── helpers ─────────────────── */
const getDuration = (start, end) => {
    if (!start || !end) return 0;
    return Math.max(0, Math.round((new Date(end) - new Date(start)) / 86400000));
};

const getProgress = (start, end) => {
    if (!start || !end) return 0;
    const now = new Date(), s = new Date(start), e = new Date(end);
    if (now < s) return 0;
    if (now > e) return 100;
    return Math.round(((now - s) / (e - s)) * 100);
};

const PRIORITY_META = {
    high: { label: 'High', color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-500/10', border: 'border-red-200 dark:border-red-500/20', icon: <Flame size={12} /> },
    medium: { label: 'Medium', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10', border: 'border-amber-200 dark:border-amber-500/20', icon: <AlertCircle size={12} /> },
    low: { label: 'Low', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10', border: 'border-emerald-200 dark:border-emerald-500/20', icon: <Circle size={12} /> },
};

const STATUS_META = {
    planned: { label: 'Planned', icon: <Circle size={14} />, color: 'text-slate-500 dark:text-slate-400' },
    in_progress: { label: 'In Progress', icon: <TrendingUp size={14} />, color: 'text-blue-600 dark:text-blue-400' },
    completed: { label: 'Completed', icon: <CheckCircle2 size={14} />, color: 'text-emerald-600 dark:text-emerald-400' },
};

const LOCAL_KEY = 'principal_year_goals';
const loadGoals = () => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'); } catch { return {}; } };
const saveGoals = (data) => localStorage.setItem(LOCAL_KEY, JSON.stringify(data));

/* ─────────────────── Goal Panel ─────────────────── */
function GoalPanel({ yearId }) {
    const [allGoals, setAllGoals] = useState(() => loadGoals());
    const goals = allGoals[yearId] || [];

    const [form, setForm] = useState({ title: '', description: '', priority: 'medium', status: 'planned' });
    const [editIdx, setEditIdx] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [adding, setAdding] = useState(false);

    const persist = (updated) => {
        const next = { ...allGoals, [yearId]: updated };
        setAllGoals(next);
        saveGoals(next);
    };

    const addGoal = () => {
        if (!form.title.trim()) return;
        persist([...goals, { ...form, id: Date.now() }]);
        setForm({ title: '', description: '', priority: 'medium', status: 'planned' });
        setAdding(false);
    };

    const saveEdit = () => {
        persist(goals.map((g, i) => i === editIdx ? { ...g, ...editForm } : g));
        setEditIdx(null);
    };

    const removeGoal = (idx) => persist(goals.filter((_, i) => i !== idx));

    const cycleStatus = (idx) => {
        const order = ['planned', 'in_progress', 'completed'];
        const next = order[(order.indexOf(goals[idx].status) + 1) % order.length];
        persist(goals.map((g, i) => i === idx ? { ...g, status: next } : g));
    };

    const completed = goals.filter(g => g.status === 'completed').length;
    const pct = goals.length ? Math.round((completed / goals.length) * 100) : 0;

    return (
        <div className="border-t border-slate-100 dark:border-white/5 px-5 sm:px-6 pt-5 pb-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                    <Target size={16} className="text-amber-500" />
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Plans &amp; Goals</span>
                    {goals.length > 0 && (
                        <span className="ml-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-full">
                            {completed}/{goals.length} · {pct}%
                        </span>
                    )}
                </div>
                <button
                    onClick={() => setAdding(p => !p)}
                    className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-3 py-1.5 rounded-xl hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all"
                >
                    <Plus size={13} /> Add Goal
                </button>
            </div>

            {/* Progress bar */}
            {goals.length > 0 && (
                <div className="mb-3 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">{pct}%</span>
                </div>
            )}

            {/* Add form */}
            {adding && (
                <div className="mb-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-2xl p-4 space-y-3">
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5"><Lightbulb size={13} /> New Goal</p>
                    <input
                        className="w-full bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 dark:text-white placeholder-slate-400"
                        placeholder="Goal title (e.g. Improve literacy rate by 20%)"
                        value={form.title}
                        onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                        onKeyDown={e => e.key === 'Enter' && addGoal()}
                    />
                    <textarea
                        className="w-full bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-300 placeholder-slate-400 resize-none"
                        rows={2}
                        placeholder="Description / action plan (optional)"
                        value={form.description}
                        onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                    />
                    <div className="flex flex-wrap gap-2">
                        <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Priority</label>
                            <select className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 dark:text-white" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                                <option value="high">🔴 High</option>
                                <option value="medium">🟡 Medium</option>
                                <option value="low">🟢 Low</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Status</label>
                            <select className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 dark:text-white" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                                <option value="planned">Planned</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={addGoal} className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-amber-500/20">
                            <Check size={14} /> Save Goal
                        </button>
                        <button onClick={() => setAdding(false)} className="px-4 py-2 bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-white/10 transition-all">
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Goal list */}
            {goals.length === 0 && !adding ? (
                <div className="flex items-center gap-2 py-3 text-slate-400 dark:text-slate-600">
                    <Target size={16} className="opacity-40" />
                    <p className="text-xs font-medium italic">No goals yet — click "Add Goal" to set plans for this year.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {goals.map((goal, idx) => {
                        const pm = PRIORITY_META[goal.priority] || PRIORITY_META.medium;
                        const sm = STATUS_META[goal.status] || STATUS_META.planned;
                        const isEdit = editIdx === idx;
                        return (
                            <div key={goal.id} className={`rounded-xl border p-3 transition-all ${goal.status === 'completed' ? 'bg-emerald-50/50 dark:bg-emerald-500/5 border-emerald-200 dark:border-emerald-500/20' : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-white/5'}`}>
                                {isEdit ? (
                                    <div className="space-y-2">
                                        <input className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 dark:text-white" value={editForm.title || ''} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} />
                                        <textarea className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-700 dark:text-slate-300 resize-none" rows={2} value={editForm.description || ''} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} />
                                        <div className="flex flex-wrap gap-2">
                                            <select className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-800 dark:text-white" value={editForm.priority || 'medium'} onChange={e => setEditForm(p => ({ ...p, priority: e.target.value }))}>
                                                <option value="high">🔴 High</option><option value="medium">🟡 Medium</option><option value="low">🟢 Low</option>
                                            </select>
                                            <select className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-800 dark:text-white" value={editForm.status || 'planned'} onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}>
                                                <option value="planned">Planned</option><option value="in_progress">In Progress</option><option value="completed">Completed</option>
                                            </select>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={saveEdit} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-all"><Check size={12} /> Save</button>
                                            <button onClick={() => setEditIdx(null)} className="px-3 py-1.5 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-3">
                                        <button onClick={() => cycleStatus(idx)} title="Click to cycle status" className={`mt-0.5 flex-shrink-0 ${sm.color} hover:scale-110 transition-transform`}>
                                            {sm.icon}
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-bold ${goal.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-600' : 'text-slate-800 dark:text-white'}`}>{goal.title}</p>
                                            {goal.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{goal.description}</p>}
                                            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                                <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${pm.bg} ${pm.color} ${pm.border}`}>{pm.icon} {pm.label}</span>
                                                <span className={`text-[10px] font-medium ${sm.color}`}>{sm.label}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <button onClick={() => { setEditIdx(idx); setEditForm({ ...goal }); }} className="p-1.5 text-slate-400 hover:text-amber-500 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-all"><Edit2 size={13} /></button>
                                            <button onClick={() => removeGoal(idx)} className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"><Trash2 size={13} /></button>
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

/* ─────────────────── Main Component ─────────────────── */
function PrincipalAcademicYears() {
    const { data: years = [], isLoading: loading } = useFetchData(['academicYears'], '/academics/academic-years/');
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { data: timetable = [] } = useFetchData(['timetable'], '/academics/timetable/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');

    // ✅ Use function-style URLs so hooks can append the ID
    const { mutate: createYear } = useCreateData('/academics/academic-years/', ['academicYears']);
    const { mutate: updateYear } = useUpdateData(id => `/academics/academic-years/${id}/`, ['academicYears']);
    const { mutate: deleteYear } = useDeleteData(id => `/academics/academic-years/${id}/`, ['academicYears']);

    const [form, setForm] = useState({ name: '', start_date: '', end_date: '', is_current: false });
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [statsExpanded, setStatsExpanded] = useState({});
    const [msg, setMsg] = useState('');
    const [confirmDelete, setConfirmDelete] = useState(null);

    const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3500); };

    const submit = () => {
        if (!form.name || !form.start_date || !form.end_date) return showMsg('❌ Please fill all required fields.');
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
            onSuccess: () => { showMsg('✅ Deleted successfully.'); setConfirmDelete(null); },
            onError: (err) => {
                console.error('Delete error:', err);
                showMsg('❌ Error deleting year.');
            }
        });
    };

    const toggleStats = (id) => setStatsExpanded(p => ({ ...p, [id]: !p[id] }));

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            {/* Page Header */}
            <div className="flex items-center gap-3 mb-1">
                <CalendarDays className="text-amber-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-slate-800 to-orange-500 dark:from-amber-300 dark:via-white dark:to-orange-300 tracking-tight">
                    Academic Years
                </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6">
                Manage school year cycles and set strategic plans &amp; goals for each academic period.
            </p>

            {msg && <StatusMsg msg={msg} />}

            {/* ── Add Year Form ── */}
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <Plus size={17} className="text-amber-500" /> Add Academic Year
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Year Name</label>
                        <input className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 font-medium text-sm" placeholder="e.g. 2025/26" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Start Date</label>
                        <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium text-sm" value={form.start_date} onChange={e => setForm(p => ({ ...p, start_date: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">End Date</label>
                        <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium text-sm" value={form.end_date} onChange={e => setForm(p => ({ ...p, end_date: e.target.value }))} />
                    </div>
                    <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium text-sm py-3 cursor-pointer">
                        <input type="checkbox" checked={form.is_current} onChange={e => setForm(p => ({ ...p, is_current: e.target.checked }))} className="w-4 h-4 rounded accent-amber-500" />
                        Mark as Current
                    </label>
                    <button onClick={submit} className="flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold py-3 hover:shadow-lg hover:shadow-amber-500/25 transition-all text-sm sm:col-span-2 lg:col-span-1">
                        <Plus size={18} /> Add Year
                    </button>
                </div>
            </div>

            {/* ── Year Cards ── */}
            {loading ? <Spinner /> : years.length === 0 ? (
                <Empty icon={<CalendarDays size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No academic years found. Add one above." />
            ) : (
                <div className="space-y-6">
                    {years.map(y => {
                        const isEditing = editId === y.id;
                        const statsOpen = statsExpanded[y.id];
                        const progress = getProgress(y.start_date, y.end_date);
                        const duration = getDuration(y.start_date, y.end_date);
                        const daysLeft = getDuration(new Date().toISOString().split('T')[0], y.end_date);

                        return (
                            <div key={y.id} className={`bg-white dark:bg-slate-900/60 backdrop-blur-xl border rounded-2xl shadow-xl transition-all duration-300 overflow-hidden ${y.is_current ? 'border-amber-400/50 dark:border-amber-500/40' : 'border-slate-200 dark:border-white/10'}`}>

                                {/* ── Card Header ── */}
                                <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                    <div className="flex-1 min-w-0">
                                        {isEditing ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <input className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium text-sm" value={editForm.name || ''} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} placeholder="Year name" />
                                                <input type="date" className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium text-sm" value={editForm.start_date || ''} onChange={e => setEditForm(p => ({ ...p, start_date: e.target.value }))} />
                                                <input type="date" className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-white font-medium text-sm" value={editForm.end_date || ''} onChange={e => setEditForm(p => ({ ...p, end_date: e.target.value }))} />
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <p className="text-slate-800 dark:text-white font-bold text-xl">{y.name}</p>
                                                    {y.is_current && (
                                                        <span className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full text-xs font-bold border border-amber-200 dark:border-amber-500/30">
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
                                                {y.start_date && y.end_date && (
                                                    <div className="mt-2 flex items-center gap-2">
                                                        <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                                            <div className={`h-full rounded-full transition-all ${progress >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'}`} style={{ width: `${Math.min(progress, 100)}%` }} />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-slate-400">{Math.min(progress, 100)}%</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {isEditing ? (
                                            <>
                                                <button onClick={() => saveEdit(y.id)} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-all"><Check size={14} /> Save</button>
                                                <button onClick={() => setEditId(null)} className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"><X size={14} /> Cancel</button>
                                            </>
                                        ) : (
                                            <>
                                                {!y.is_current && (
                                                    <button onClick={() => updateYear({ id: y.id, is_current: true }, { onSuccess: () => showMsg('✅ Set as current year!'), onError: () => showMsg('❌ Error updating year.') })} className="px-3 py-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-xl text-xs font-bold border border-amber-100 dark:border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all whitespace-nowrap">
                                                        Set Current
                                                    </button>
                                                )}
                                                <button onClick={() => { setEditId(y.id); setEditForm({ name: y.name, start_date: y.start_date, end_date: y.end_date, is_current: y.is_current }); }} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-amber-600 rounded-xl transition-all" title="Edit">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => setConfirmDelete(y.id)} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-red-500 rounded-xl transition-all" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                                <button onClick={() => toggleStats(y.id)} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-amber-500 rounded-xl transition-all" title="Toggle stats">
                                                    {statsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* ── Stats Panel (collapsible) ── */}
                                {statsOpen && !isEditing && (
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
                                        <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-100 dark:border-amber-500/20">
                                            <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                                                📅 This academic period runs from <strong>{y.start_date}</strong> to <strong>{y.end_date}</strong> — a total of <strong>{duration} school days</strong>.
                                                {progress >= 100 ? ' This year has been completed.' : progress > 0 ? ` Currently ${progress}% through the year.` : ' This year has not started yet.'}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* ── Goals Panel (always visible) ── */}
                                {!isEditing && <GoalPanel yearId={y.id} />}

                                {/* ── Delete Confirmation ── */}
                                {confirmDelete === y.id && (
                                    <div className="border-t border-red-100 dark:border-red-500/20 px-5 sm:px-6 py-4 bg-red-50 dark:bg-red-500/10">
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

export default PrincipalAcademicYears;
