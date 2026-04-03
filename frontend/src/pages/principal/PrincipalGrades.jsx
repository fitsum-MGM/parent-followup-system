import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { ClipboardList, Search, TrendingUp, Award, ArrowUpRight, RefreshCw, BookOpen, Filter, Layers } from 'lucide-react';

function PrincipalGrades() {
    const { data: grades = [], isLoading: loadingG, refetch } = useFetchData(['grades'], '/academics/grades/');
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');

    const loading = loadingG || loadingS;

    const [search, setSearch] = useState('');
    const [subjectFilter, setSubjectFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');

    // student id → class name
    const studentClassMap = useMemo(() => {
        const map = {};
        students.forEach(s => { map[s.id] = s.assigned_class || '—'; });
        return map;
    }, [students]);

    const enriched = useMemo(() => grades.map(g => ({
        ...g,
        studentName: g.student_name || `Student #${g.student}`,
        studentClass: studentClassMap[g.student] || '—',
        subjectLabel: g.subject || g.subject_name || 'Unknown',
    })), [grades, studentClassMap]);

    const analytics = useMemo(() => {
        if (!enriched.length) return { avg: '0', max: '0', min: '0', subjects: [], topStudents: [], subjectList: [] };
        const scores = enriched.map(g => parseFloat(g.score || 0));
        const avg = (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);

        const subjectMap = {};
        enriched.forEach(g => {
            const subj = g.subjectLabel;
            if (!subjectMap[subj]) subjectMap[subj] = { scores: [], pass: 0, fail: 0 };
            const s = parseFloat(g.score || 0);
            subjectMap[subj].scores.push(s);
            if (s >= 50) subjectMap[subj].pass++; else subjectMap[subj].fail++;
        });
        const subjects = Object.entries(subjectMap).map(([name, data]) => ({
            name,
            avg: (data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1),
            max: Math.max(...data.scores).toFixed(1), min: Math.min(...data.scores).toFixed(1),
            count: data.scores.length, pass: data.pass, fail: data.fail,
            passRate: Math.round(data.pass / data.scores.length * 100),
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

        const studentMap = {};
        enriched.forEach(g => {
            const id = g.student;
            if (!studentMap[id]) studentMap[id] = { name: g.studentName, scores: [], cls: g.studentClass };
            studentMap[id].scores.push(parseFloat(g.score || 0));
        });
        const topStudents = Object.values(studentMap).map(s => ({
            ...s, avg: (s.scores.reduce((a, b) => a + b, 0) / s.scores.length).toFixed(1), count: s.scores.length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg)).slice(0, 10);

        const subjectList = [...new Set(enriched.map(g => g.subjectLabel))].sort();
        return { avg, max: Math.max(...scores).toFixed(1), min: Math.min(...scores).toFixed(1), subjects, topStudents, subjectList };
    }, [enriched]);

    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    const filtered = useMemo(() => enriched.filter(g => {
        const matchSearch = search === '' || g.studentName.toLowerCase().includes(search.toLowerCase());
        const matchSubject = subjectFilter === 'ALL' || g.subjectLabel === subjectFilter;
        const matchClass = classFilter === 'ALL' || g.studentClass === classFilter;
        return matchSearch && matchSubject && matchClass;
    }).slice(0, 50), [enriched, search, subjectFilter, classFilter]);

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><ClipboardList className="text-purple-500" size={28} /> Academic Performance</h2>
                <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Grade analytics across all subjects — {grades.length} total records.</p>

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                    ['School Average', analytics.avg + '%', 'from-purple-500 to-violet-600'],
                    ['Highest Score', analytics.max + '%', 'from-emerald-500 to-green-600'],
                    ['Lowest Score', analytics.min + '%', 'from-red-500 to-rose-600'],
                    ['Total Grades', grades.length, 'from-blue-500 to-indigo-600'],
                ].map(([label, value, color]) => (
                    <div key={label} className={`bg-gradient-to-br ${color} rounded-2xl p-5`}>
                        <p className="text-3xl font-black text-white">{value}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest mt-1">{label}</p>
                    </div>
                ))}
            </div>

            {/* Subject Performance Table */}
            {analytics.subjects.length > 0 && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><BookOpen className="text-indigo-500" size={20} /> Subject Performance</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead><tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider">
                                <th className="p-3">Subject</th><th className="p-3 text-center">Avg</th><th className="p-3 text-center">High</th><th className="p-3 text-center">Low</th><th className="p-3 text-center">Pass</th><th className="p-3 text-center">Fail</th><th className="p-3">Pass Rate</th>
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {analytics.subjects.map(s => (
                                    <tr key={s.name} className="hover:bg-slate-50 dark:hover:bg-white/5">
                                        <td className="p-3 font-bold text-slate-800 dark:text-white">{s.name}</td>
                                        <td className="p-3 text-center"><span className={`font-bold ${parseFloat(s.avg) >= 70 ? 'text-emerald-500' : parseFloat(s.avg) >= 50 ? 'text-amber-500' : 'text-red-500'}`}>{s.avg}%</span></td>
                                        <td className="p-3 text-center text-emerald-500 font-medium">{s.max}%</td>
                                        <td className="p-3 text-center text-red-500 font-medium">{s.min}%</td>
                                        <td className="p-3 text-center"><span className="bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{s.pass}</span></td>
                                        <td className="p-3 text-center"><span className="bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{s.fail}</span></td>
                                        <td className="p-3"><div className="flex items-center gap-2"><div className="w-20 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden"><div className={`h-full rounded-full ${s.passRate >= 80 ? 'bg-emerald-500' : s.passRate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: s.passRate + '%' }} /></div><span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{s.passRate}%</span></div></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Top Students */}
            {analytics.topStudents.length > 0 && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Award className="text-amber-500" size={20} /> Top 10 Students</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {analytics.topStudents.map((s, i) => (
                            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${i < 3 ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-600' : 'bg-slate-100 dark:bg-white/10 text-slate-500'}`}>#{i + 1}</div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800 dark:text-white text-sm truncate">{s.name}</p>
                                    <p className="text-[10px] text-slate-500 flex items-center gap-1"><Layers size={8} /> {s.cls} · {s.count} subjects</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    <ArrowUpRight size={14} className="text-emerald-500" />
                                    <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">{s.avg}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Detailed Grade Records - with class + subject filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" placeholder="Search student..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400 flex-shrink-0" />
                    <select className="px-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <select className="px-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium" value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
                    <option value="ALL">All Subjects</option>
                    {analytics.subjectList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead><tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50 dark:bg-transparent">
                        <th className="p-4">Student</th><th className="p-4">Class</th><th className="p-4">Subject</th><th className="p-4">Score</th><th className="p-4">Semester</th>
                    </tr></thead>
                    <tbody>{filtered.map(g => (
                        <tr key={g.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition">
                            <td className="p-4 text-slate-800 dark:text-white font-bold">{g.studentName}</td>
                            <td className="p-4"><span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full text-[10px] font-bold">{g.studentClass}</span></td>
                            <td className="p-4 text-slate-600 dark:text-slate-400">{g.subjectLabel}</td>
                            <td className="p-4"><span className={`font-bold ${g.score >= 75 ? 'text-emerald-500' : g.score >= 60 ? 'text-amber-500' : 'text-red-500'}`}>{g.score}%</span></td>
                            <td className="p-4 text-slate-500 dark:text-slate-500 text-xs">{g.semester || '—'}</td>
                        </tr>
                    ))}</tbody>
                </table>
                {filtered.length === 0 && <p className="text-center py-8 text-slate-500 dark:text-slate-400 font-medium">No grades match selected filters.</p>}
            </div>
        </div>
    );
}

export default PrincipalGrades;
