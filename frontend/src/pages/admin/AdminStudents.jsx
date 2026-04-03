import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg } from '../../components/Shared/AdminHelpers';
import { Search, Eye, RefreshCw, Filter, Users } from 'lucide-react';

function AdminStudents() {
    const { data: students = [], isLoading: loading, refetch } = useFetchData(['students'], '/students/');
    const [search, setSearch] = useState('');
    const [classFilter, setClassFilter] = useState('ALL');
    const [genderFilter, setGenderFilter] = useState('ALL');
    const [detailModal, setDetailModal] = useState(null);

    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    const filtered = useMemo(() => {
        return students.filter(s => {
            const name = `${s.user_details?.first_name || ''} ${s.user_details?.last_name || ''}`.trim();
            const matchSearch = search === '' || (name + (s.assigned_class || '') + (s.student_id_number || '')).toLowerCase().includes(search.toLowerCase());
            const matchClass = classFilter === 'ALL' || s.assigned_class === classFilter;
            const matchGender = genderFilter === 'ALL' || s.gender === genderFilter;
            return matchSearch && matchClass && matchGender;
        });
    }, [students, search, classFilter, genderFilter]);

    const stats = useMemo(() => ({
        total: students.length, male: students.filter(s => s.gender === 'M').length,
        female: students.filter(s => s.gender === 'F').length, classes: classOptions.length,
    }), [students, classOptions]);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                    <Users className="text-indigo-500" size={28} />
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Student Profiles</h2>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20 px-3 py-1 rounded-full">{filtered.length} / {students.length}</span>
                    <button onClick={() => refetch()} className="p-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 rounded-full transition-all"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /></button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                {[['Total Students', stats.total, 'from-indigo-500 to-blue-600'], ['Male', stats.male, 'from-sky-500 to-blue-600'], ['Female', stats.female, 'from-pink-500 to-rose-600'], ['Classes', stats.classes, 'from-violet-500 to-purple-600']].map(([l, v, c]) => (
                    <div key={l} className={`bg-gradient-to-br ${c} rounded-2xl p-4 text-center`}>
                        <p className="text-2xl font-black text-white">{v}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{l}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" placeholder="Search by name, class, or ID..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400 flex-shrink-0" />
                    <select className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex gap-2">
                    {['ALL', 'M', 'F'].map(g => (
                        <button key={g} onClick={() => setGenderFilter(g)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${genderFilter === g ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/15'}`}>
                            {g === 'ALL' ? 'All' : g === 'M' ? 'Male' : 'Female'}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? <Spinner /> : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {filtered.length === 0 ? <Empty msg="No students found for selected filters." /> : filtered.map((s, i) => (
                        <div key={s.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-white/10 shadow-xl hover:shadow-2xl hover:border-indigo-500/30 transition-all duration-300 group">
                            <div className="flex items-center gap-4 mb-5 pb-5 border-b border-slate-100 dark:border-white/5">
                                <Avatar name={s.user_details?.first_name} i={i} />
                                <div>
                                    <div className="font-bold text-slate-800 dark:text-white text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{s.user_details?.first_name} {s.user_details?.last_name}</div>
                                    <div className="text-[11px] font-bold tracking-widest uppercase text-slate-400 mt-1">Student ID #{s.id}</div>
                                </div>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5">
                                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Class</span>
                                    <span className="font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/80 dark:bg-indigo-500/10 px-3 py-0.5 rounded-md text-xs">{s.assigned_class || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5">
                                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Gender</span>
                                    <span className={`font-bold text-xs px-2 py-0.5 rounded-full ${s.gender === 'M' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-pink-50 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400'}`}>{s.gender === 'M' ? 'Male' : s.gender === 'F' ? 'Female' : '—'}</span>
                                </div>
                                <div className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5">
                                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Parent</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-xs">{s.parent_name || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5">
                                    <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Contact</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-xs truncate max-w-[140px]">{s.user_details?.email || '—'}</span>
                                </div>
                            </div>
                            <button onClick={() => setDetailModal(s)} className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 transition-all">
                                <Eye size={14} /> View Full Profile
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Detail Modal */}
            {detailModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={() => setDetailModal(null)}>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl w-full max-w-md p-8 shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
                        <div className="flex items-center gap-4 mb-6">
                            <Avatar name={detailModal.user_details?.first_name} i={0} />
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white">{detailModal.user_details?.first_name} {detailModal.user_details?.last_name}</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">@{detailModal.user_details?.username}</p>
                            </div>
                        </div>
                        <div className="space-y-3 text-sm bg-slate-50 dark:bg-white/5 p-4 rounded-xl border border-slate-100 dark:border-white/5">
                            {[
                                ['Student ID', detailModal.student_id_number],
                                ['Classroom', detailModal.assigned_class],
                                ['Grade Level', detailModal.grade_level],
                                ['Parent', detailModal.parent_name],
                                ['Gender', detailModal.gender === 'M' ? 'Male' : detailModal.gender === 'F' ? 'Female' : '—'],
                                ['Date of Birth', detailModal.date_of_birth],
                                ['Enrolled', detailModal.enrollment_date],
                                ['Phone', detailModal.user_details?.phone_number],
                                ['Email', detailModal.user_details?.email],
                                ['Status', detailModal.is_active ? '✅ Active' : '❌ Inactive'],
                            ].map(([label, value]) => (
                                <div key={label} className="flex justify-between items-center">
                                    <span className="text-slate-500 font-medium">{label}</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 text-right">{value || '—'}</span>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setDetailModal(null)} className="mt-6 w-full py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 dark:bg-white/5 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-all">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminStudents;
