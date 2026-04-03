import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { CalendarCheck, Search, TrendingUp, Users, AlertTriangle, RefreshCw, Filter } from 'lucide-react';

function PrincipalAttendance() {
    const { data: records = [], isLoading: loadingA, refetch } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');

    const loading = loadingA || loadingS;

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [dateFilter, setDateFilter] = useState('');
    const [classFilter, setClassFilter] = useState('ALL');

    // student id → { name, class }
    const studentMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            const name = `${s.user_first_name || s.user_details?.first_name || ''} ${s.user_last_name || s.user_details?.last_name || ''}`.trim();
            map[s.id] = { name: name || `Student #${s.id}`, class: s.assigned_class || '—' };
        });
        return map;
    }, [students]);

    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    const analytics = useMemo(() => {
        const present = records.filter(r => r.status === 'PRESENT').length;
        const absent = records.filter(r => r.status === 'ABSENT').length;
        const late = records.filter(r => r.status === 'LATE').length;
        const total = records.length;
        const rate = total ? ((present / total) * 100).toFixed(1) : '0';

        const studentStat = {};
        records.forEach(r => {
            const id = r.student;
            const info = studentMap[id] || {};
            if (!studentStat[id]) studentStat[id] = { name: r.student_name || info.name || `#${id}`, present: 0, absent: 0, late: 0, total: 0, class: info.class || '—' };
            studentStat[id][r.status.toLowerCase()]++;
            studentStat[id].total++;
        });
        const chronicAbsent = Object.values(studentStat).filter(s => s.total > 0 && (s.absent / s.total) > 0.2).sort((a, b) => (b.absent / b.total) - (a.absent / a.total));

        return { present, absent, late, total, rate, chronicAbsent };
    }, [records, studentMap]);

    const filtered = useMemo(() => records.filter(r => {
        const info = studentMap[r.student] || {};
        const matchSearch = search === '' || (r.student_name || info.name || '').toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
        const matchDate = dateFilter === '' || r.date === dateFilter;
        const matchClass = classFilter === 'ALL' || info.class === classFilter;
        return matchSearch && matchStatus && matchDate && matchClass;
    }).slice(0, 50), [records, studentMap, search, statusFilter, dateFilter, classFilter]);

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><CalendarCheck className="text-teal-500" size={28} /> Attendance Monitor</h2>
                <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">School-wide attendance tracking — {analytics.total} records.</p>

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                    ['Attendance Rate', analytics.rate + '%', 'from-teal-500 to-emerald-600'],
                    ['Present', analytics.present, 'from-emerald-500 to-green-600'],
                    ['Absent', analytics.absent, 'from-red-500 to-rose-600'],
                    ['Late', analytics.late, 'from-amber-500 to-orange-600'],
                ].map(([label, value, color]) => (
                    <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-5`}>
                        <p className="text-3xl font-black text-white">{value}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Chronic Absenteeism Alert */}
            {analytics.chronicAbsent.length > 0 && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-5 mb-6">
                    <h3 className="font-bold text-red-700 dark:text-red-300 mb-3 flex items-center gap-2"><AlertTriangle size={18} /> Chronic Absenteeism ({analytics.chronicAbsent.length} students &gt; 20% absent)</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {analytics.chronicAbsent.slice(0, 6).map(s => (
                            <div key={s.name} className="flex items-center justify-between p-3 bg-white dark:bg-white/5 rounded-xl border border-red-100 dark:border-red-500/10">
                                <div>
                                    <span className="font-bold text-slate-800 dark:text-white text-sm block truncate max-w-[130px]">{s.name}</span>
                                    <span className="text-[10px] text-slate-400">{s.class}</span>
                                </div>
                                <span className="text-red-600 dark:text-red-400 font-black text-sm flex-shrink-0">{Math.round(s.absent / s.total * 100)}% absent</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col gap-3 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter size={14} className="text-slate-400 flex-shrink-0" />
                        <select className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium appearance-none cursor-pointer pr-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }} value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                            <option value="ALL" className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">All Classes</option>
                            {classOptions.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-800 dark:text-white">{c}</option>)}
                        </select>
                    </div>
                    <input type="date" className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
                </div>
                <div className="flex gap-2 flex-wrap">
                    {['ALL', 'PRESENT', 'ABSENT', 'LATE'].map(s => (
                        <button key={s} onClick={() => setStatusFilter(s)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${statusFilter === s ? 'bg-amber-500 text-white shadow-lg' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>
                            {s === 'ALL' ? 'All' : s}
                        </button>
                    ))}
                    <span className="ml-auto text-xs text-slate-500 dark:text-slate-400 self-center font-medium">{filtered.length} records</span>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead><tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50 dark:bg-transparent">
                        <th className="p-4">Student</th><th className="p-4">Class</th><th className="p-4">Date</th><th className="p-4">Status</th><th className="p-4">Marked By</th>
                    </tr></thead>
                    <tbody>{filtered.map(r => {
                        const info = studentMap[r.student] || {};
                        return (
                            <tr key={r.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                <td className="p-4 text-slate-800 dark:text-white font-bold">{r.student_name || info.name || `#${r.student}`}</td>
                                <td className="p-4"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{info.class || '—'}</span></td>
                                <td className="p-4 text-slate-600 dark:text-slate-400">{r.date}</td>
                                <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-bold ${r.status === 'PRESENT' ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : r.status === 'ABSENT' ? 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400'}`}>{r.status}</span></td>
                                <td className="p-4 text-slate-500 dark:text-slate-500 text-xs">{r.marked_by_name || '—'}</td>
                            </tr>
                        );
                    })}</tbody>
                </table>
                {filtered.length === 0 && <p className="text-center py-8 text-slate-500 dark:text-slate-400 font-medium">No attendance records match.</p>}
            </div>
        </div>
    );
}

export default PrincipalAttendance;
