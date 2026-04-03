import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty, scoreColor } from '../../components/Shared/AdminHelpers';
import { Search, RefreshCw, Filter, BookOpen, TrendingDown } from 'lucide-react';

function AdminGrades() {
    const { data: grades = [], isLoading: loadingG, refetch } = useFetchData(['grades'], '/academics/grades/');
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');

    const loading = loadingG || loadingS;

    const [search, setSearch] = useState('');
    const [classFilter, setClassFilter] = useState('ALL');
    const [subjectFilter, setSubjectFilter] = useState('ALL');

    // student id → { name, class }
    const studentMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            const name = `${s.user_details?.first_name || s.user_first_name || ''} ${s.user_details?.last_name || s.user_last_name || ''}`.trim();
            map[s.id] = { name: name || `Student #${s.id}`, class: s.assigned_class || '—' };
        });
        return map;
    }, [students]);

    const subjectList = useMemo(() => [...new Set(grades.map(g => g.subject || g.subject_name).filter(Boolean))].sort(), [grades]);
    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    const enriched = useMemo(() => grades.map(g => ({
        ...g,
        studentName: g.student_name || studentMap[g.student]?.name || `#${g.student}`,
        studentClass: studentMap[g.student]?.class || '—',
        subjectLabel: g.subject || g.subject_name || '—',
    })), [grades, studentMap]);

    const filtered = useMemo(() => {
        return enriched.filter(g => {
            const matchSearch = search === '' || g.studentName.toLowerCase().includes(search.toLowerCase());
            const matchClass = classFilter === 'ALL' || g.studentClass === classFilter;
            const matchSubject = subjectFilter === 'ALL' || g.subjectLabel === subjectFilter;
            return matchSearch && matchClass && matchSubject;
        });
    }, [enriched, search, classFilter, subjectFilter]);

    const stats = useMemo(() => {
        const scores = filtered.map(g => parseFloat(g.score || 0));
        const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—';
        const failing = filtered.filter(g => parseFloat(g.score) < 60).length;
        return { total: filtered.length, avg, failing };
    }, [filtered]);

    const getGradeLetter = (score) => {
        const s = parseFloat(score);
        if (s >= 90) return 'A';
        if (s >= 75) return 'B';
        if (s >= 60) return 'C';
        return 'F';
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 mb-1">
                <BookOpen className="text-indigo-500" size={28} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Grades Management</h2>
                <button onClick={() => refetch()} className="ml-2 p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 rounded-full transition-all" title="Refresh"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">System-wide view of all posted grades.</p>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                    ['Total Entries', stats.total, 'text-indigo-600 dark:text-indigo-300'],
                    ['School Average', stats.avg !== '—' ? stats.avg + '%' : '—', 'text-emerald-600 dark:text-emerald-300'],
                    ['Failing (<60%)', stats.failing, 'text-red-600 dark:text-red-300'],
                ].map(([label, value, cls]) => (
                    <div key={label} className="relative p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 shadow-xl hover:border-indigo-500/30 transition-all">
                        <div className={`text-3xl font-black ${cls} mb-1`}>{value}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{label}</div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Search by student name..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400 flex-shrink-0" />
                    <select className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <BookOpen size={14} className="text-slate-400 flex-shrink-0" />
                    <select className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
                        <option value="ALL">All Subjects</option>
                        {subjectList.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            {loading ? <Spinner /> : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                {['Student', 'Class', 'Subject', 'Score', 'Grade', 'Date'].map(h => (
                                    <th key={h} className="p-4 sm:p-5 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={6}><Empty /></td></tr>
                            ) : filtered.map(g => (
                                <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <td className="p-4 font-bold text-slate-800 dark:text-white">{g.studentName}</td>
                                    <td className="p-4"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{g.studentClass}</span></td>
                                    <td className="p-4 text-slate-600 dark:text-slate-300 font-medium">{g.subjectLabel}</td>
                                    <td className="p-4 font-black text-slate-800 dark:text-white">{parseFloat(g.score).toFixed(1)}<span className="text-xs text-slate-400">%</span></td>
                                    <td className="p-4"><span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${scoreColor(parseFloat(g.score))}`}>{getGradeLetter(g.score)}</span></td>
                                    <td className="p-4 text-xs text-slate-500 dark:text-slate-400">{g.date_recorded ? new Date(g.date_recorded).toLocaleDateString() : '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AdminGrades;
