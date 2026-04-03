import React from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/DeptHeadHelpers';
import { Users, BookOpen, ClipboardList, TrendingDown, TrendingUp, Megaphone, Activity } from 'lucide-react';

function DeptOverview() {
    const { data: profile = {}, isLoading: loadingP } = useFetchData(['profile'], '/users/profile/');
    const dept = profile.department || 'Department';

    const { data: users = [], isLoading: loadingU } = useFetchData(['users'], '/users/list/');
    const teachers = users.filter(x => x.role === 'TEACHER');

    const { data: allSubjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const subjects = profile.department ? allSubjects.filter(s => s.department === profile.department || !s.department) : allSubjects;

    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');

    // Only consider grades for subjects in this department
    const subjectNames = new Set(subjects.map(s => s.name));
    const deptGrades = grades.filter(g => subjectNames.has(g.subject || g.subject_name));

    const { data: anns = [], isLoading: loadingA } = useFetchData(['announcements'], '/communication/announcements/');

    const loading = loadingP || loadingU || loadingS || loadingG || loadingA;

    if (loading) return <Spinner />;

    const avg = deptGrades.length ? (deptGrades.reduce((s, g) => s + parseFloat(g.score), 0) / deptGrades.length).toFixed(1) : '—';
    const failing = deptGrades.filter(g => parseFloat(g.score) < 60).length;

    return (
        <div>
            <div className="flex items-center gap-3 mb-8">
                <Activity className="text-teal-500" size={32} />
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">{dept} Overview</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">High-level snapshot of your department's performance and resources.</p>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-8">
                {[
                    ['Total Teachers', teachers.length, 'from-teal-500 to-emerald-600', Users],
                    ['Subjects Administered', subjects.length, 'from-blue-500 to-indigo-600', BookOpen],
                    ['Average Dept Score', avg !== '—' ? avg + '%' : '—', 'from-purple-500 to-fuchsia-600', ClipboardList],
                    ['Failing Records', failing, 'from-rose-500 to-red-600', TrendingDown],
                ].map(([label, value, color, Icon]) => (
                    <div key={label} className={`bg-gradient-to-br ${color} rounded-3xl p-6 shadow-xl relative overflow-hidden group`}>
                        <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                            <Icon size={100} />
                        </div>
                        <Icon size={24} className="text-white/80 mb-3" />
                        <p className="text-4xl font-black text-white relative z-10">{value}</p>
                        <p className="text-white/80 text-[11px] font-bold uppercase tracking-widest mt-2 relative z-10">{label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Department Details */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Users size={20} className="text-teal-500" /> Department Composition
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Department Head</span>
                            <span className="font-bold text-slate-800 dark:text-white">{profile.first_name} {profile.last_name}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Contact Email</span>
                            <span className="font-bold text-slate-800 dark:text-white">{profile.email}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Total Subjects</span>
                            <span className="font-bold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/20 px-3 py-1 rounded-full">{subjects.length}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Total Grade Records</span>
                            <span className="font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1 rounded-full">{deptGrades.length}</span>
                        </div>
                    </div>
                </div>

                {/* Recent Announcements */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Megaphone size={20} className="text-amber-500" /> Recent Announcements
                    </h3>
                    <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                        {anns.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                                <Megaphone size={32} className="mb-3 opacity-50" />
                                <p className="text-sm">No recent announcements.</p>
                            </div>
                        ) : anns.slice(0, 3).map(a => (
                            <div key={a.id} className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/10 border-l-4 border-l-amber-500">
                                <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">{a.title}</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{a.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeptOverview;
