import React, { useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { BarChart3, Users, GraduationCap, CalendarCheck, BookOpen, ShieldAlert, TrendingUp, Award, UserX, ArrowUpRight, ArrowDownRight, Target, PieChart, Layers, RefreshCw } from 'lucide-react';

function PrincipalReports() {
    const { data: users = [], refetch: refU } = useFetchData(['users'], '/users/list/');
    const { data: attendance = [], refetch: refA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], refetch: refG } = useFetchData(['grades'], '/academics/grades/');
    const { data: behavior = [], refetch: refB } = useFetchData(['behavior'], '/academics/behavior/');
    const { data: subjects = [], refetch: refS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: classrooms = [], refetch: refC } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: students = [], refetch: refSt } = useFetchData(['students'], '/students/');
    const { data: disciplinary = [], refetch: refD } = useFetchData(['disciplinary'], '/academics/disciplinary/');

    const analytics = useMemo(() => {
        const totalUsers = users.length;
        const activeUsers = users.filter(u => u.is_active).length;
        const attRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100) : 0;
        const absentRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'ABSENT').length / attendance.length * 100) : 0;
        const avgGrade = grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score || 0), 0) / grades.length).toFixed(1) : '0';
        const maxGrade = grades.length ? Math.max(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';
        const minGrade = grades.length ? Math.min(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';

        // Subject Performance
        const subjectMap = {};
        grades.forEach(g => {
            const subj = g.subject || 'Unknown';
            if (!subjectMap[subj]) subjectMap[subj] = { scores: [], pass: 0, fail: 0 };
            const s = parseFloat(g.score || 0);
            subjectMap[subj].scores.push(s);
            if (s >= 50) subjectMap[subj].pass++; else subjectMap[subj].fail++;
        });
        const subjectPerf = Object.entries(subjectMap).map(([name, data]) => ({
            name, avg: (data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1),
            pass: data.pass, fail: data.fail, count: data.scores.length,
            passRate: Math.round(data.pass / data.scores.length * 100),
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

        // Grade Distribution
        const gradeRanges = [
            { label: 'A (90-100)', min: 90, max: 100, color: 'bg-emerald-500' },
            { label: 'B (80-89)', min: 80, max: 89, color: 'bg-blue-500' },
            { label: 'C (70-79)', min: 70, max: 79, color: 'bg-purple-500' },
            { label: 'D (60-69)', min: 60, max: 69, color: 'bg-amber-500' },
            { label: 'F (<60)', min: 0, max: 59, color: 'bg-red-500' },
        ];
        const gradeDist = gradeRanges.map(r => ({ ...r, count: grades.filter(g => { const s = parseFloat(g.score || 0); return s >= r.min && s <= r.max; }).length }));

        // Top/at-risk students
        const studentMap = {};
        grades.forEach(g => {
            const id = g.student;
            if (!studentMap[id]) studentMap[id] = { name: g.student_name || `Student #${id}`, scores: [] };
            studentMap[id].scores.push(parseFloat(g.score || 0));
        });
        const studentAvgs = Object.values(studentMap).map(s => ({
            ...s, avg: (s.scores.reduce((a, b) => a + b, 0) / s.scores.length).toFixed(1), subjects: s.scores.length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));
        const topPerformers = studentAvgs.slice(0, 5);
        const atRisk = studentAvgs.filter(s => parseFloat(s.avg) < 50).slice(0, 5);

        // Demographics
        const maleCount = students.filter(s => s.gender === 'M').length;
        const femaleCount = students.filter(s => s.gender === 'F').length;

        // Staff counts
        const teachers = users.filter(u => u.role === 'TEACHER').length;
        const deptHeads = users.filter(u => u.role === 'DEPARTMENT_HEAD').length;

        return { totalUsers, activeUsers, attRate, absentRate, avgGrade, maxGrade, minGrade, subjectPerf, gradeDist, topPerformers, atRisk, maleCount, femaleCount, teachers, deptHeads };
    }, [users, attendance, grades, behavior, subjects, classrooms, students, disciplinary]);

    const card = 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6';

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><BarChart3 className="text-indigo-500" size={28} /> School Reports</h2>
                <button onClick={() => { refU(); refA(); refG(); refB(); refS(); refC(); refSt(); refD(); }} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Comprehensive analytics and insights for school leadership.</p>

            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                {[
                    ['Users', analytics.totalUsers, <Users size={18} />, 'from-indigo-500 to-purple-600'],
                    ['Students', students.length, <GraduationCap size={18} />, 'from-blue-500 to-cyan-600'],
                    ['Teachers', analytics.teachers, <Users size={18} />, 'from-emerald-500 to-teal-600'],
                    ['Att. Rate', analytics.attRate + '%', <CalendarCheck size={18} />, 'from-teal-500 to-green-600'],
                    ['Avg Grade', analytics.avgGrade + '%', <Target size={18} />, 'from-purple-500 to-violet-600'],
                ].map(([l, v, icon, c]) => (
                    <div key={l} className={`bg-gradient-to-br ${c} rounded-2xl p-4`}>
                        <span className="text-white/50">{icon}</span>
                        <p className="text-2xl font-black text-white mt-1">{v}</p>
                        <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest">{l}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Grade Distribution */}
                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><PieChart className="text-purple-500" size={18} /> Grade Distribution</h3>
                    <div className="space-y-3">
                        {analytics.gradeDist.map(gd => {
                            const pct = grades.length ? Math.round(gd.count / grades.length * 100) : 0;
                            return (
                                <div key={gd.label}>
                                    <div className="flex justify-between text-xs mb-1"><span className="font-bold text-slate-600 dark:text-slate-300">{gd.label}</span><span className="text-slate-500">{gd.count} ({pct}%)</span></div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden"><div className={`h-full rounded-full ${gd.color}`} style={{ width: pct + '%' }} /></div>
                                </div>
                            );
                        })}
                        <div className="pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-3 gap-3 text-center">
                            <div><p className="text-lg font-black text-emerald-500">{analytics.maxGrade}%</p><p className="text-[9px] font-bold uppercase text-slate-500">Highest</p></div>
                            <div><p className="text-lg font-black text-purple-500">{analytics.avgGrade}%</p><p className="text-[9px] font-bold uppercase text-slate-500">Average</p></div>
                            <div><p className="text-lg font-black text-red-500">{analytics.minGrade}%</p><p className="text-[9px] font-bold uppercase text-slate-500">Lowest</p></div>
                        </div>
                    </div>
                </div>

                {/* Demographics */}
                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Users className="text-pink-500" size={18} /> Student Demographics</h3>
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1 p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-center">
                            <p className="text-2xl font-black text-blue-600 dark:text-blue-300">{analytics.maleCount}</p>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-blue-500">Male</p>
                        </div>
                        <div className="flex-1 p-4 rounded-xl bg-pink-50 dark:bg-pink-500/10 border border-pink-200 dark:border-pink-500/20 text-center">
                            <p className="text-2xl font-black text-pink-600 dark:text-pink-300">{analytics.femaleCount}</p>
                            <p className="text-[9px] font-bold uppercase tracking-widest text-pink-500">Female</p>
                        </div>
                    </div>
                    {students.length > 0 && <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-4 overflow-hidden flex"><div className="h-full bg-blue-500" style={{ width: Math.round(analytics.maleCount / students.length * 100) + '%' }} /><div className="h-full bg-pink-500" style={{ width: Math.round(analytics.femaleCount / students.length * 100) + '%' }} /></div>}
                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/10">
                        <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Staff Composition</h4>
                        <div className="flex gap-3">
                            <div className="flex-1 p-3 rounded-lg bg-slate-50 dark:bg-white/5 text-center"><p className="text-xl font-black text-slate-800 dark:text-white">{analytics.teachers}</p><p className="text-[9px] font-bold uppercase text-slate-500">Teachers</p></div>
                            <div className="flex-1 p-3 rounded-lg bg-slate-50 dark:bg-white/5 text-center"><p className="text-xl font-black text-slate-800 dark:text-white">{analytics.deptHeads}</p><p className="text-[9px] font-bold uppercase text-slate-500">Dept Heads</p></div>
                            <div className="flex-1 p-3 rounded-lg bg-slate-50 dark:bg-white/5 text-center"><p className="text-xl font-black text-slate-800 dark:text-white">{disciplinary.length}</p><p className="text-[9px] font-bold uppercase text-slate-500">Disciplinary</p></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Subject Performance */}
            {analytics.subjectPerf.length > 0 && (
                <div className={`${card} mb-6`}>
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><BookOpen className="text-fuchsia-500" size={18} /> Subject Performance</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead><tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-slate-500 text-[10px] uppercase tracking-wider">
                                <th className="p-3">Subject</th><th className="p-3 text-center">Avg</th><th className="p-3 text-center">Pass</th><th className="p-3 text-center">Fail</th><th className="p-3">Pass Rate</th>
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {analytics.subjectPerf.map(s => (
                                    <tr key={s.name} className="hover:bg-slate-50 dark:hover:bg-white/5">
                                        <td className="p-3 font-bold text-slate-800 dark:text-white">{s.name}</td>
                                        <td className="p-3 text-center"><span className={`font-bold ${parseFloat(s.avg) >= 70 ? 'text-emerald-500' : parseFloat(s.avg) >= 50 ? 'text-amber-500' : 'text-red-500'}`}>{s.avg}%</span></td>
                                        <td className="p-3 text-center"><span className="bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold">{s.pass}</span></td>
                                        <td className="p-3 text-center"><span className="bg-red-50 dark:bg-red-500/20 text-red-600 px-2 py-0.5 rounded-full text-[10px] font-bold">{s.fail}</span></td>
                                        <td className="p-3"><div className="flex items-center gap-2"><div className="w-20 bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden"><div className={`h-full rounded-full ${s.passRate >= 80 ? 'bg-emerald-500' : s.passRate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: s.passRate + '%' }} /></div><span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{s.passRate}%</span></div></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Top & At-Risk */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {analytics.topPerformers.length > 0 && (
                    <div className={card}>
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Award className="text-amber-500" size={18} /> Top 5 Performers</h3>
                        <div className="space-y-2">
                            {analytics.topPerformers.map((s, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-white/5">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black ${i < 3 ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-600' : 'bg-slate-200 dark:bg-white/10 text-slate-500'}`}>#{i + 1}</div>
                                    <div className="flex-1 min-w-0"><p className="font-bold text-slate-800 dark:text-white text-sm truncate">{s.name}</p></div>
                                    <span className="font-black text-emerald-500 flex items-center gap-0.5"><ArrowUpRight size={12} />{s.avg}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><UserX className="text-red-500" size={18} /> At-Risk Students</h3>
                    {analytics.atRisk.length === 0 ?
                        <div className="text-center py-6"><p className="text-3xl mb-2">🎉</p><p className="font-bold text-emerald-600 dark:text-emerald-300">No at-risk students!</p><p className="text-xs text-slate-500 mt-1">All students above 50% threshold.</p></div>
                        :
                        <div className="space-y-2">
                            {analytics.atRisk.map((s, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-red-50/50 dark:bg-red-500/5 border border-red-100 dark:border-red-500/10">
                                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black bg-red-100 dark:bg-red-500/20 text-red-600">!</div>
                                    <div className="flex-1 min-w-0"><p className="font-bold text-slate-800 dark:text-white text-sm truncate">{s.name}</p></div>
                                    <span className="font-black text-red-500 flex items-center gap-0.5"><ArrowDownRight size={12} />{s.avg}%</span>
                                </div>
                            ))}
                        </div>
                    }
                </div>
            </div>
        </div>
    );
}

export default PrincipalReports;
