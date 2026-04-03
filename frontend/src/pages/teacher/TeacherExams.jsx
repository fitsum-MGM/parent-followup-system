import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/TeacherHelpers';
import { Calendar, RefreshCw, Plus, Trash2, Filter } from 'lucide-react';

const EXAM_TYPES = ['TEST', 'QUIZ'];
const TYPE_COLORS = {
    MIDTERM: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/20',
    FINAL: 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/20',
    QUIZ: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20',
    TEST: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20'
};

function TeacherExams() {
    const { data: exams = [], isLoading: loadingE, refetch: refetchE } = useFetchData(['exams'], '/academics/exams/');
    const { data: assignments = [], isLoading: loadingA } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { mutate: createExam } = useCreateData('/academics/exams/', ['exams']);
    const { mutate: deleteExam } = useDeleteData(id => `/academics/exams/${id}/`, ['exams']);

    const loading = loadingE || loadingA;
    const [form, setForm] = useState({ classroom: '', subject: '', exam_type: 'TEST', date: '', start_time: '', room_number: '' });
    const [msg, setMsg] = useState('');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');
    const [confirmDel, setConfirmDel] = useState(null);

    const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

    // Group available options based on teacher assignments
    const options = useMemo(() => {
        const classes = new Map();
        const subjects = new Map();
        assignments.filter(a => a.is_active).forEach(a => {
            if (a.classroom) classes.set(a.classroom, { id: a.classroom, name: a.classroom_name });
            if (a.subject) subjects.set(a.subject, { id: a.subject, name: a.subject_name });
            // If they are homeroom, they might not have specific subjects attached to that assignment, 
            // but we'll assume they mostly schedule tests for subjects they explicitly teach.
        });
        return {
            classes: Array.from(classes.values()).sort((a, b) => a.name.localeCompare(b.name)),
            subjects: Array.from(subjects.values()).sort((a, b) => a.name.localeCompare(b.name))
        };
    }, [assignments]);

    const submit = () => {
        if (!form.classroom || !form.subject || !form.date || !form.start_time)
            return showMsg('❌ Please fill Classroom, Subject, Date & Start time.');
        createExam(form, {
            onSuccess: () => { showMsg('✅ Assessment scheduled!'); setForm({ classroom: '', subject: '', exam_type: 'TEST', date: '', start_time: '', room_number: '' }); },
            onError: () => showMsg('❌ Error scheduling assessment.')
        });
    };

    const handleDelete = (id) => {
        deleteExam(id, {
            onSuccess: () => { showMsg('✅ Assessment removed.'); setConfirmDel(null); },
            onError: () => showMsg('❌ Error removing assessment.')
        });
    };

    const filtered = useMemo(() => {
        return exams.filter(e => {
            const matchType = typeFilter === 'ALL' || e.exam_type === typeFilter;
            const matchClass = classFilter === 'ALL' || String(e.classroom) === classFilter;
            return matchType && matchClass;
        }).sort((a, b) => new Date(a.date) - new Date(b.date) || (a.start_time || '').localeCompare(b.start_time || ''));
    }, [exams, typeFilter, classFilter]);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-1">
                <Calendar className="text-red-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-600 to-orange-500 tracking-tight">Assessments & Quizzes</h2>
                <button onClick={() => refetchE()} className="ml-2 p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-red-600 rounded-full transition-all" title="Refresh"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Schedule and manage tests and quizzes for your assigned classes.</p>

            {msg && <StatusMsg msg={msg} />}

            {/* Add Form */}
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Plus size={18} className="text-red-500" /> Schedule Assessment</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Classroom</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.classroom} onChange={e => setForm(p => ({ ...p, classroom: e.target.value }))}>
                            <option value="">Select Classroom</option>
                            {options.classes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Subject</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}>
                            <option value="">Select Subject</option>
                            {options.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Assessment Type</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.exam_type} onChange={e => setForm(p => ({ ...p, exam_type: e.target.value }))}>
                            {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Date</label>
                        <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Time</label>
                        <input type="time" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.start_time} onChange={e => setForm(p => ({ ...p, start_time: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Room Number</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-red-500/50 outline-none" value={form.room_number} onChange={e => setForm(p => ({ ...p, room_number: e.target.value }))}>
                            <option value="">Select Room</option>
                            {classrooms.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                        </select>
                    </div>
                    <button onClick={submit} className="bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-xl py-3 font-bold hover:shadow-lg hover:shadow-red-500/20 transition-all flex items-center justify-center gap-2 h-[50px]">
                        <Plus size={18} /> Schedule
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="flex gap-2 flex-wrap flex-1">
                    <button onClick={() => setTypeFilter('ALL')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${typeFilter === 'ALL' ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>All Types</button>
                    {EXAM_TYPES.map(t => (
                        <button key={t} onClick={() => setTypeFilter(t === typeFilter ? 'ALL' : t)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${typeFilter === t ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>
                            {t} <span className="opacity-60">({exams.filter(e => e.exam_type === t).length})</span>
                        </button>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400" />
                    <select className="px-4 py-2 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium text-sm focus:ring-2 focus:ring-red-500/50 outline-none" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {options.classes.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Table */}
            {loading ? <Spinner /> : filtered.length === 0 ? (
                <Empty icon={<Calendar size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No assessments scheduled for selected filters." />
            ) : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-transparent text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider">
                                <th className="p-4">Date & Time</th>
                                <th className="p-4">Class</th>
                                <th className="p-4">Subject</th>
                                <th className="p-4">Type</th>
                                <th className="p-4">Room</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map(e => (
                                <tr key={e.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-800 dark:text-white">{new Date(e.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono font-bold mt-0.5">{e.start_time}</div>
                                    </td>
                                    <td className="p-4"><span className="bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full text-[10px] font-bold">{e.classroom_name}</span></td>
                                    <td className="p-4 font-bold text-slate-800 dark:text-white">{e.subject_name}</td>
                                    <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${TYPE_COLORS[e.exam_type] || ''}`}>{e.exam_type}</span></td>
                                    <td className="p-4 text-slate-500 dark:text-slate-500 text-xs">{e.room_number || '—'}</td>
                                    <td className="p-4">
                                        {confirmDel === e.id ? (
                                            <div className="flex gap-1">
                                                <button onClick={() => handleDelete(e.id)} className="px-2 py-1 bg-red-500 text-white rounded text-[10px] font-bold">Delete</button>
                                                <button onClick={() => setConfirmDel(null)} className="px-2 py-1 bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded text-[10px] font-bold">Cancel</button>
                                            </div>
                                        ) : (
                                            <button onClick={() => setConfirmDel(e.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={14} /></button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default TeacherExams;
