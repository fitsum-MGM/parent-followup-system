import React, { useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { Users, GraduationCap, BookOpen, CalendarCheck, TrendingUp, AlertTriangle, ShieldAlert, Clock, Award, BarChart3 } from 'lucide-react';

function PrincipalOverview({ stats }) {
    const { data: attendance = [] } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [] } = useFetchData(['grades'], '/academics/grades/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: disciplinary = [] } = useFetchData(['disciplinary'], '/academics/disciplinary/');
    const { data: events = [] } = useFetchData(['events'], '/communication/events/');
    const { data: behavior = [] } = useFetchData(['behavior'], '/academics/behavior/');

    const analytics = useMemo(() => {
        const attRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100) : 0;
        const avgGrade = grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score || 0), 0) / grades.length).toFixed(1) : '0';

        // Grade distribution
        const gradeRanges = [
            { label: 'A (90-100)', min: 90, max: 100, color: 'bg-emerald-500' },
            { label: 'B (80-89)', min: 80, max: 89, color: 'bg-blue-500' },
            { label: 'C (70-79)', min: 70, max: 79, color: 'bg-purple-500' },
            { label: 'D (60-69)', min: 60, max: 69, color: 'bg-amber-500' },
            { label: 'F (<60)', min: 0, max: 59, color: 'bg-red-500' },
        ];
        const gradeDist = gradeRanges.map(r => ({
            ...r,
            count: grades.filter(g => { const s = parseFloat(g.score || 0); return s >= r.min && s <= r.max; }).length,
        }));

        // Subject averages
        const subjectMap = {};
        grades.forEach(g => {
            const subj = g.subject || 'Unknown';
            if (!subjectMap[subj]) subjectMap[subj] = [];
            subjectMap[subj].push(parseFloat(g.score || 0));
        });
        const subjectAvgs = Object.entries(subjectMap).map(([name, scores]) => ({
            name, avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1),
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

        // Upcoming events
        const today = new Date().toISOString().split('T')[0];
        const upcoming = events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);

        return { attRate, avgGrade, gradeDist, subjectAvgs, upcoming, disciplinaryCount: disciplinary.length, behaviorCount: behavior.length };
    }, [attendance, grades, events, disciplinary, behavior]);

    const kpis = [
        { label: 'Students', value: stats.students, icon: <GraduationCap size={20} />, color: 'from-blue-500 to-blue-700', text: 'text-blue-300' },
        { label: 'Teachers', value: stats.teachers, icon: <Users size={20} />, color: 'from-emerald-500 to-emerald-700', text: 'text-emerald-300' },
        { label: 'Parents', value: stats.parents, icon: <Users size={20} />, color: 'from-violet-500 to-violet-700', text: 'text-violet-300' },
        { label: 'Total Users', value: stats.totalUsers, icon: <Users size={20} />, color: 'from-amber-500 to-amber-700', text: 'text-amber-300' },
        { label: 'Att. Rate', value: analytics.attRate + '%', icon: <CalendarCheck size={20} />, color: 'from-teal-500 to-teal-700', text: 'text-teal-300' },
        { label: 'Avg Grade', value: analytics.avgGrade + '%', icon: <TrendingUp size={20} />, color: 'from-rose-500 to-rose-700', text: 'text-rose-300' },
        { label: 'Disciplinary', value: analytics.disciplinaryCount, icon: <ShieldAlert size={20} />, color: 'from-red-500 to-red-700', text: 'text-red-300' },
        { label: 'Subjects', value: subjects.length, icon: <BookOpen size={20} />, color: 'from-indigo-500 to-indigo-700', text: 'text-indigo-300' },
    ];

    return (
        <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2 flex items-center gap-3"><BarChart3 className="text-amber-500" size={28} /> School Overview</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Comprehensive snapshot of school performance and activity.</p>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {kpis.map(k => (
                    <div key={k.label} className={`bg-gradient-to-br ${k.color} rounded-2xl p-5 shadow-lg`}>
                        <span className="text-white/60">{k.icon}</span>
                        <p className="text-3xl font-black text-white mt-2">{k.value}</p>
                        <p className={`${k.text} text-[10px] font-bold uppercase tracking-widest mt-1`}>{k.label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Grade Distribution */}
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Award className="text-purple-500" size={20} /> Grade Distribution</h3>
                    <div className="space-y-3">
                        {analytics.gradeDist.map(gd => {
                            const pct = grades.length ? Math.round(gd.count / grades.length * 100) : 0;
                            return (
                                <div key={gd.label}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-bold text-slate-600 dark:text-slate-300">{gd.label}</span>
                                        <span className="text-slate-500 dark:text-slate-400">{gd.count} ({pct}%)</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                        <div className={`h-full rounded-full ${gd.color} transition-all duration-700`} style={{ width: pct + '%' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Subject Performance */}
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><BookOpen className="text-indigo-500" size={20} /> Subject Averages</h3>
                    {analytics.subjectAvgs.length === 0 ? <p className="text-slate-500 text-sm">No grade data available.</p> :
                        <div className="space-y-3">
                            {analytics.subjectAvgs.map(s => (
                                <div key={s.name} className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300 w-28 truncate">{s.name}</span>
                                    <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                                        <div className={`h-full rounded-full transition-all duration-700 ${parseFloat(s.avg) >= 70 ? 'bg-emerald-500' : parseFloat(s.avg) >= 50 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: s.avg + '%' }} />
                                    </div>
                                    <span className={`text-sm font-black w-14 text-right ${parseFloat(s.avg) >= 70 ? 'text-emerald-500' : parseFloat(s.avg) >= 50 ? 'text-amber-500' : 'text-red-500'}`}>{s.avg}%</span>
                                </div>
                            ))}
                        </div>
                    }
                </div>
            </div>

            {/* Upcoming Events */}
            {analytics.upcoming.length > 0 && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Clock className="text-amber-500" size={20} /> Upcoming Events</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {analytics.upcoming.map(e => (
                            <div key={e.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                <div className="flex justify-between items-start mb-1">
                                    <p className="font-bold text-slate-800 dark:text-white text-sm">{e.title}</p>
                                    <span className="text-[9px] font-bold bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/20">{e.date}</span>
                                </div>
                                {e.location && <p className="text-[10px] text-slate-500 dark:text-slate-400">📍 {e.location}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default PrincipalOverview;
