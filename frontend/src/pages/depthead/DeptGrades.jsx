import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty } from '../../components/Shared/DeptHeadHelpers';
import { ClipboardList, Search, Filter, TrendingUp, Award, BookOpen } from 'lucide-react';

function DeptGrades() {
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: allSubjects = [], isLoading: loadingSub } = useFetchData(['subjects'], '/academics/subjects/');

    const loading = loadingG || loadingS || loadingSub;

    const [search, setSearch] = useState('');
    const [subjectFilter, setSubjectFilter] = useState('ALL');

    // Filter subjects belonging to this department
    const deptSubjects = useMemo(() => {
        const dept = profile.department;
        return dept ? allSubjects.filter(s => s.department === dept || !s.department) : allSubjects;
    }, [allSubjects, profile.department]);

    const subjectNames = useMemo(() => new Set(deptSubjects.map(s => s.name)), [deptSubjects]);

    // Student lookup
    const studentMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            const name = `${s.user_details?.first_name || s.user_first_name || ''} ${s.user_details?.last_name || s.user_last_name || ''}`.trim();
            map[s.id] = { name: name || `Student #${s.id}`, class: s.assigned_class || '—' };
        });
        return map;
    }, [students]);

    // Enriched grades for DEPT ONLY
    const deptGrades = useMemo(() => {
        return grades
            .filter(g => subjectNames.has(g.subject || g.subject_name))
            .map(g => ({
                ...g,
                studentName: g.student_name || studentMap[g.student]?.name || `#${g.student}`,
                studentClass: studentMap[g.student]?.class || '—',
                subjectLabel: g.subject || g.subject_name || '—',
                numericScore: parseFloat(g.score || 0)
            }));
    }, [grades, subjectNames, studentMap]);

    const filtered = useMemo(() => {
        return deptGrades.filter(g => {
            const matchSearch = search === '' || g.studentName.toLowerCase().includes(search.toLowerCase());
            const matchSubject = subjectFilter === 'ALL' || g.subjectLabel === subjectFilter;
            return matchSearch && matchSubject;
        });
    }, [deptGrades, search, subjectFilter]);

    const stats = useMemo(() => {
        const scores = filtered.map(g => g.numericScore);
        const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0';
        const pass = scores.filter(s => s >= 60).length;
        const passRate = scores.length ? Math.round((pass / scores.length) * 100) : 0;
        return { total: scores.length, avg, passRate };
    }, [filtered]);

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <ClipboardList className="text-teal-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Grade Records</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Review {deptGrades.length} grades for subjects managed by your department.</p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    ['Total Records', stats.total, 'text-teal-600 dark:text-teal-400', ClipboardList],
                    ['Filtered Average', stats.avg + '%', 'text-indigo-600 dark:text-indigo-400', TrendingUp],
                    ['Pass Rate', stats.passRate + '%', 'text-emerald-600 dark:text-emerald-400', Award],
                ].map(([label, value, colorClass, Icon]) => (
                    <div key={label} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-200 dark:border-white/10 shadow-xl flex items-center justify-between">
                        <div>
                            <p className={`text-4xl font-black ${colorClass} mb-1`}>{value}</p>
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{label}</p>
                        </div>
                        <div className={`p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5`}>
                            <Icon size={28} className={colorClass} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/50 shadow-sm" placeholder="Search by student name..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                    <BookOpen size={14} className="text-slate-400 flex-shrink-0 ml-2" />
                    <select className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/50 shadow-sm" value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
                        <option value="ALL">All Subjects</option>
                        {[...subjectNames].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
            </div>

            {loading ? <Spinner /> : filtered.length === 0 ? (
                <Empty msg="No grade records found." icon="📭" />
            ) : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                {['Student', 'Class', 'Subject', 'Score', 'Date'].map(h => (
                                    <th key={h} className="p-5 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {filtered.map(g => (
                                <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                                    <td className="p-5 font-extrabold text-slate-800 dark:text-white">{g.studentName}</td>
                                    <td className="p-5"><span className="bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-teal-200 dark:border-teal-500/20">{g.studentClass}</span></td>
                                    <td className="p-5 font-semibold text-slate-600 dark:text-slate-300">{g.subjectLabel}</td>
                                    <td className="p-5">
                                        <span className={`px-4 py-1.5 rounded-full text-xs font-black border ${g.numericScore >= 80 ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' :
                                                g.numericScore >= 60 ? 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20' :
                                                    'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'
                                            }`}>{g.numericScore}%</span>
                                    </td>
                                    <td className="p-5 text-xs font-medium text-slate-500 dark:text-slate-400">{g.date_recorded || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default DeptGrades;
