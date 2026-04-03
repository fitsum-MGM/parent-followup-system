import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty, Avatar } from '../../components/Shared/DeptHeadHelpers';
import { Users, Search, Mail, Phone, BookOpen, GraduationCap } from 'lucide-react';

function DeptTeachers() {
    const { data: users = [], isLoading } = useFetchData(['users'], '/users/list/');
    const [search, setSearch] = useState('');

    const teachers = useMemo(() => users.filter(x => x.role === 'TEACHER'), [users]);

    const filtered = useMemo(() => {
        return teachers.filter(t => {
            const name = `${t.first_name || ''} ${t.last_name || ''}`.trim().toLowerCase();
            const term = search.toLowerCase();
            return name.includes(term) || t.email.toLowerCase().includes(term) || t.username.toLowerCase().includes(term);
        });
    }, [teachers, search]);

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <Users className="text-teal-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Department Teachers</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and view profiles for all {teachers.length} teachers under your department.</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        className="w-full sm:w-80 pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/50 shadow-sm"
                        placeholder="Search name, email, or username..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? <Spinner /> : filtered.length === 0 ? (
                <Empty msg="No teachers found matching your search." icon="👨‍🏫" />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtered.map((t, i) => (
                        <div key={t.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-white/10 shadow-xl hover:shadow-2xl hover:border-teal-500/30 transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <Avatar name={t.first_name || t.username} i={i} className="w-14 h-14 text-2xl" />
                                    <div>
                                        <h3 className="font-extrabold text-lg text-slate-800 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                                            {t.first_name} {t.last_name}
                                        </h3>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">@{t.username}</p>
                                    </div>
                                </div>
                                <span className="bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-teal-200 dark:border-teal-500/20">Active</span>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex flex-shrink-0 items-center justify-center text-slate-500"><Mail size={14} /></div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Email Address</p>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{t.email || '—'}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-2xl">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex flex-shrink-0 items-center justify-center text-slate-500"><GraduationCap size={14} /></div>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Role</p>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-white">Teacher</p>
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

export default DeptTeachers;
