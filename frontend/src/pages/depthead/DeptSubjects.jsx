import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty } from '../../components/Shared/DeptHeadHelpers';
import { BookOpen, Search, Clock, Users, Link } from 'lucide-react';

function DeptSubjects() {
    const { data: profile = {}, isLoading: loadingP } = useFetchData(['profile'], '/users/profile/');
    const { data: allSubjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');

    const loading = loadingP || loadingS || loadingG;
    const [search, setSearch] = useState('');

    const deptSubjects = useMemo(() => {
        const dept = profile.department;
        return dept ? allSubjects.filter(s => s.department === dept || !s.department) : allSubjects;
    }, [allSubjects, profile.department]);

    // calculate enrollment roughly by counting unique students graded in the subject
    const subjectStats = useMemo(() => {
        const stats = {};
        deptSubjects.forEach(s => {
            const subjectGrades = grades.filter(g => (g.subject === s.name || g.subject_name === s.name));
            const uniqueStudents = new Set(subjectGrades.map(g => g.student)).size;
            stats[s.name] = uniqueStudents;
        });
        return stats;
    }, [deptSubjects, grades]);

    const filtered = useMemo(() => {
        return deptSubjects.filter(s => {
            const term = search.toLowerCase();
            return s.name.toLowerCase().includes(term) || (s.code && s.code.toLowerCase().includes(term));
        });
    }, [deptSubjects, search]);

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <BookOpen className="text-indigo-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Department Curriculum</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and view details for {deptSubjects.length} subjects under your administration.</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        className="w-full sm:w-80 pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-sm"
                        placeholder="Search by subject name or code..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? <Spinner /> : filtered.length === 0 ? (
                <Empty msg="No subjects found in this department or matching your search." icon="📚" />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map(s => (
                        <div key={s.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-200 dark:border-white/10 shadow-xl hover:-translate-y-1 hover:shadow-2xl hover:border-indigo-500/30 transition-all duration-300 group flex flex-col relative overflow-hidden">
                            <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500 pointer-events-none">
                                <BookOpen size={120} />
                            </div>

                            <div className="flex items-start justify-between mb-4 relative z-10">
                                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                                    <BookOpen size={24} />
                                </div>
                                {s.code && (
                                    <span className="font-mono text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg">
                                        {s.code}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 relative z-10 mb-6">
                                <h3 className="font-black text-xl text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{s.name}</h3>
                                <div className="flex items-center gap-1 mt-2 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-widest">
                                    <Link size={12} /> {s.department || profile.department || 'General'} Dept
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 relative z-10 pt-4 border-t border-slate-100 dark:border-white/10">
                                <div className="flex items-center justify-center gap-2 flex-col bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                                    <Clock size={16} className="text-slate-400" />
                                    <div className="text-center">
                                        <div className="font-black text-slate-800 dark:text-white leading-tight">{s.credit_hours}</div>
                                        <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-tight">Credits</div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-center gap-2 flex-col bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                                    <Users size={16} className="text-slate-400" />
                                    <div className="text-center">
                                        <div className="font-black text-slate-800 dark:text-white leading-tight">{subjectStats[s.name] || 0}</div>
                                        <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-tight">Students</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default DeptSubjects;
