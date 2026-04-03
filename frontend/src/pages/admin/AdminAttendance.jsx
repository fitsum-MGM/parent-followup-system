import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty } from '../../components/Shared/AdminHelpers';
import { RefreshCw, Filter, Search, CalendarCheck, Users, TrendingUp, AlertCircle } from 'lucide-react';

const ATT_BADGE = {
    PRESENT: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20',
    ABSENT: 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/20',
    LATE: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20',
};

function AdminAttendance() {
    const { data: records = [], isLoading: loadingA, refetch } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');

    const loading = loadingA || loadingS;

    const [statusFilter, setStatusFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');
    const [dateFilter, setDateFilter] = useState('');
    const [search, setSearch] = useState('');

    // Build student lookup: student id → { name, class }
    const studentMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            const name = `${s.user_details?.first_name || s.user_first_name || ''} ${s.user_details?.last_name || s.user_last_name || ''}`.trim();
            map[s.id] = { name: name || `Student #${s.id}`, class: s.assigned_class || s.classroom_name || '—' };
        });
        return map;
    }, [students]);

    const stats = useMemo(() => {
        const total = records.length;
        const present = records.filter(r => r.status === 'PRESENT').length;
        const absent = records.filter(r => r.status === 'ABSENT').length;
        const late = records.filter(r => r.status === 'LATE').length;
        const rate = total ? ((present / total) * 100).toFixed(1) : '0';
        return { total, present, absent, late, rate };
    }, [records]);

    const filtered = useMemo(() => {
        return records.filter(r => {
            const studentInfo = studentMap[r.student] || {};
            const matchSearch = search === '' || (studentInfo.name || '').toLowerCase().includes(search.toLowerCase());
            const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
            const matchDate = dateFilter === '' || r.date === dateFilter;
            const matchClass = classFilter === 'ALL' || studentInfo.class === classFilter;
            return matchSearch && matchStatus && matchDate && matchClass;
        });
    }, [records, studentMap, statusFilter, classFilter, dateFilter, search]);

    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class || s.classroom_name).filter(Boolean))].sort(), [students]);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 mb-1">
                <CalendarCheck className="text-indigo-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Attendance Records</h2>
                <button onClick={() => refetch()} className="ml-2 p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 rounded-full transition-all" title="Refresh"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">System-wide view of all student attendance records — {records.length} total.</p>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {[
                    ['Attendance Rate', stats.rate + '%', 'from-teal-500 to-emerald-600', TrendingUp],
                    ['Present', stats.present, 'from-emerald-500 to-green-600', Users],
                    ['Absent', stats.absent, 'from-red-500 to-rose-600', AlertCircle],
                    ['Late', stats.late, 'from-amber-500 to-orange-600', CalendarCheck],
                ].map(([label, value, color, Icon]) => (
                    <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-5`}>
                        <Icon size={18} className="text-white/70 mb-1" />
                        <p className="text-2xl sm:text-3xl font-black text-white">{value}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Search student name..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    {/* Class Filter */}
                    <div className="flex items-center gap-2">
                        <Filter size={14} className="text-slate-400 flex-shrink-0" />
                        <select className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                            <option value="ALL">All Classes</option>
                            {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    {/* Date Filter */}
                    <input type="date" className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
                </div>
                {/* Status Buttons */}
                <div className="flex gap-2 flex-wrap">
                    {['ALL', 'PRESENT', 'ABSENT', 'LATE'].map(f => (
                        <button key={f} onClick={() => setStatusFilter(f)} className={`px-5 py-2 rounded-xl text-[11px] font-bold tracking-wider uppercase transition-all ${statusFilter === f ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>{f}</button>
                    ))}
                    <span className="ml-auto flex items-center text-xs text-slate-500 font-medium">{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
                </div>
            </div>

            {loading ? <Spinner /> : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                {['Student Name', 'Class', 'Date', 'Status'].map(h => (
                                    <th key={h} className="p-4 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={4}><Empty /></td></tr>
                            ) : filtered.map(rec => {
                                const info = studentMap[rec.student] || { name: `Student #${rec.student}`, class: '—' };
                                return (
                                    <tr key={rec.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                        <td className="p-4 font-bold text-slate-800 dark:text-white">{rec.student_name || info.name}</td>
                                        <td className="p-4"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{info.class}</span></td>
                                        <td className="p-4 text-slate-500 dark:text-slate-400 text-sm">{rec.date}</td>
                                        <td className="p-4"><span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${ATT_BADGE[rec.status] || 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200'}`}>{rec.status}</span></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminAttendance;
