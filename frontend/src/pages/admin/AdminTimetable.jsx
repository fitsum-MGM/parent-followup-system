import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/AdminHelpers';
import { Clock, RefreshCw, Plus, Trash2, Filter } from 'lucide-react';

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAY_LABELS = { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday' };
const DAY_COLORS = {
    MON: 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/20',
    TUE: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20',
    WED: 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/20',
    THU: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20',
    FRI: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/20',
    SAT: 'bg-slate-50 dark:bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-500/20',
};

function AdminTimetable() {
    const { data: entries = [], isLoading: loadingE, refetch: refetchE } = useFetchData(['timetable'], '/academics/timetable/');
    const { data: rooms = [], isLoading: loadingR } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: subjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const { mutate: createEntry } = useCreateData('/academics/timetable/', ['timetable']);
    const { mutate: deleteEntry } = useDeleteData(id => `/academics/timetable/${id}/`, ['timetable']);

    const loading = loadingE || loadingR || loadingS;
    const [form, setForm] = useState({ classroom: '', subject: '', day: 'MON', start_time: '', end_time: '', room_number: '' });
    const [msg, setMsg] = useState('');
    const [dayFilter, setDayFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');
    const [confirmDel, setConfirmDel] = useState(null);

    const showMsg = (text) => { setMsg(text); setTimeout(() => setMsg(''), 3000); };

    const submit = () => {
        if (!form.classroom || !form.subject || !form.start_time || !form.end_time)
            return showMsg('❌ Please fill Classroom, Subject, Start & End time.');
        createEntry(form, {
            onSuccess: () => { showMsg('✅ Entry added!'); setForm({ classroom: '', subject: '', day: 'MON', start_time: '', end_time: '', room_number: '' }); },
            onError: () => showMsg('❌ Error adding entry.')
        });
    };

    const handleDelete = (id) => {
        deleteEntry(id, {
            onSuccess: () => { showMsg('✅ Entry removed.'); setConfirmDel(null); },
            onError: () => showMsg('❌ Error removing entry.')
        });
    };

    const filtered = useMemo(() => {
        return entries.filter(e => {
            const matchDay = dayFilter === 'ALL' || e.day === dayFilter;
            const matchClass = classFilter === 'ALL' || String(e.classroom) === classFilter;
            return matchDay && matchClass;
        }).sort((a, b) => {
            const di = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
            return di !== 0 ? di : (a.start_time || '').localeCompare(b.start_time || '');
        });
    }, [entries, dayFilter, classFilter]);

    const grouped = useMemo(() => {
        const map = {};
        filtered.forEach(e => { if (!map[e.day]) map[e.day] = []; map[e.day].push(e); });
        return map;
    }, [filtered]);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 mb-1">
                <Clock className="text-indigo-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Timetable</h2>
                <button onClick={() => refetchE()} className="ml-2 p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 rounded-full transition-all" title="Refresh"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Manage the weekly class schedule — {entries.length} total entries.</p>

            {msg && <StatusMsg msg={msg} />}

            {/* Add Form */}
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Plus size={18} className="text-indigo-500" /> Add Timetable Entry</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Classroom</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.classroom} onChange={e => setForm(p => ({ ...p, classroom: e.target.value }))}>
                            <option value="">Select Classroom</option>
                            {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Subject</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}>
                            <option value="">Select Subject</option>
                            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Day of Week</label>
                        <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.day} onChange={e => setForm(p => ({ ...p, day: e.target.value }))}>
                            {DAYS.map(d => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Start Time</label>
                        <input list="start-times" type="time" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.start_time} onChange={e => setForm(p => ({ ...p, start_time: e.target.value }))} />
                        <datalist id="start-times"><option value="08:00" /><option value="08:50" /><option value="09:40" /><option value="10:30" /><option value="11:20" /><option value="13:00" /><option value="13:50" /><option value="14:40" /></datalist>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">End Time</label>
                        <input list="end-times" type="time" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.end_time} onChange={e => setForm(p => ({ ...p, end_time: e.target.value }))} />
                        <datalist id="end-times"><option value="08:45" /><option value="09:35" /><option value="10:25" /><option value="11:15" /><option value="12:05" /><option value="13:45" /><option value="14:35" /><option value="15:25" /></datalist>
                    </div>
                    <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Room Number</label>
                        <input list="room-opts" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" placeholder="e.g. Lab 1" value={form.room_number} onChange={e => setForm(p => ({ ...p, room_number: e.target.value }))} />
                        <datalist id="room-opts"><option value="Main Hall" /><option value="Science Lab" /><option value="Computer Lab" /><option value="Library" /><option value="Gymnasium" /></datalist>
                    </div>
                    <button onClick={submit} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl py-3 font-bold hover:shadow-lg hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 h-[50px]">
                        <Plus size={18} /> Add Entry
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                {/* Day Tabs */}
                <div className="flex gap-2 flex-wrap flex-1">
                    <button onClick={() => setDayFilter('ALL')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${dayFilter === 'ALL' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>All Days</button>
                    {DAYS.map(d => (
                        <button key={d} onClick={() => setDayFilter(d === dayFilter ? 'ALL' : d)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${dayFilter === d ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>
                            {d} <span className="opacity-60">({entries.filter(e => e.day === d).length})</span>
                        </button>
                    ))}
                </div>
                {/* Class Filter */}
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400" />
                    <select className="px-4 py-2 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium text-sm focus:ring-2 focus:ring-indigo-500/50 outline-none" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {rooms.map(r => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
                    </select>
                </div>
            </div>

            {loading ? <Spinner /> : Object.keys(grouped).length === 0 ? (
                <Empty icon={<Clock size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No timetable entries found for selected filters." />
            ) : (
                <div className="space-y-6">
                    {DAYS.filter(d => grouped[d]).map(day => (
                        <div key={day}>
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${DAY_COLORS[day]}`}>{DAY_LABELS[day]}</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{grouped[day].length} class{grouped[day].length !== 1 ? 'es' : ''}</span>
                            </div>
                            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm">
                                <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-transparent text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider">
                                            <th className="p-4">Time</th>
                                            <th className="p-4">Subject</th>
                                            <th className="p-4">Class</th>
                                            <th className="p-4">Teacher</th>
                                            <th className="p-4">Room</th>
                                            <th className="p-4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {grouped[day].map(e => (
                                            <tr key={e.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                                <td className="p-4 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold">{e.start_time} – {e.end_time}</td>
                                                <td className="p-4 font-bold text-slate-800 dark:text-white">{e.subject_name}</td>
                                                <td className="p-4"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{e.classroom_name}</span></td>
                                                <td className="p-4 text-slate-500 dark:text-slate-400 text-xs">{e.teacher_name || <span className="text-slate-300 dark:text-slate-600">Unassigned</span>}</td>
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
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default AdminTimetable;
