import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { GraduationCap, Search, RefreshCw, Users, Layers, MessageSquare, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function PrincipalStudents() {
    const { data: students = [], isLoading: loading, refetch } = useFetchData(['students'], '/students/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [gradeFilter, setGradeFilter] = useState('ALL');
    const [genderFilter, setGenderFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');

    const gradeList = useMemo(() => [...new Set(students.map(s => s.grade_level).filter(Boolean))].sort(), [students]);
    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    // Navigate to messages with parent pre-selected
    const messageParent = (student) => {
        const parents = users.filter(u => u.role === 'PARENT');
        const parentUser = parents.find(u =>
            u.id === student.parent_id ||
            `${u.first_name} ${u.last_name}`.trim() === (student.parent_name || '').trim()
        );
        navigate('/principal/messages', {
            state: {
                preSelectParentId: parentUser?.id || null,
                preSelectParentName: student.parent_name ||
                    (parentUser ? `${parentUser.first_name} ${parentUser.last_name}` : ''),
                studentName: `${student.user_first_name || ''} ${student.user_last_name || ''}`.trim()
            }
        });
    };

    const filtered = useMemo(() => {
        return students.filter(s => {
            const firstName = s.user_details?.first_name || '';
            const lastName = s.user_details?.last_name || '';
            const name = `${firstName} ${lastName} ${s.student_id_number || ''}`.toLowerCase();
            const matchSearch = search === '' || name.includes(search.toLowerCase());
            const matchGrade = gradeFilter === 'ALL' || s.grade_level === gradeFilter;
            const matchGender = genderFilter === 'ALL' || s.gender === genderFilter;
            const matchClass = classFilter === 'ALL' || s.assigned_class === classFilter;
            return matchSearch && matchGrade && matchGender && matchClass;
        });
    }, [students, search, gradeFilter, genderFilter, classFilter]);

    const stats = useMemo(() => ({
        total: students.length,
        male: students.filter(s => s.gender === 'M').length,
        female: students.filter(s => s.gender === 'F').length,
        grades: gradeList.length,
    }), [students, gradeList]);

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><GraduationCap className="text-blue-500" size={28} /> Student Directory</h2>
                <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">View all enrolled students across all grade levels — {stats.total} total.</p>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[['Total', stats.total, 'from-blue-500 to-indigo-600'], ['Male', stats.male, 'from-sky-500 to-blue-600'], ['Female', stats.female, 'from-pink-500 to-rose-600'], ['Grade Levels', stats.grades, 'from-violet-500 to-purple-600']].map(([l, v, c]) => (
                    <div key={l} className={`bg-gradient-to-br ${c} rounded-2xl p-4 text-center`}>
                        <p className="text-2xl font-black text-white">{v}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{l}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6 flex-wrap">
                <div className="relative flex-1 min-w-[180px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" placeholder="Search by name or ID..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                    <option value="ALL" className="dark:bg-slate-800">All Classes</option>
                    {classOptions.map(c => <option key={c} value={c} className="dark:bg-slate-800">{c}</option>)}
                </select>
                <select className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" value={gradeFilter} onChange={e => setGradeFilter(e.target.value)}>
                    <option value="ALL" className="dark:bg-slate-800">All Grades</option>
                    {gradeList.map(g => <option key={g} value={g} className="dark:bg-slate-800">{g}</option>)}
                </select>
                <div className="flex gap-2">
                    {['ALL', 'M', 'F'].map(g => (
                        <button key={g} onClick={() => setGenderFilter(g)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${genderFilter === g ? 'bg-amber-500 text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>
                            {g === 'ALL' ? 'All' : g === 'M' ? 'Male' : 'Female'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Student Table */}
            <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead><tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider bg-slate-50 dark:bg-transparent">
                        <th className="p-4">Student</th><th className="p-4">ID</th><th className="p-4">Grade</th><th className="p-4">Class</th><th className="p-4">Gender</th><th className="p-4">Parent</th><th className="p-4">Actions</th>
                    </tr></thead>
                    <tbody>{filtered.slice(0, 50).map((s, i) => (
                        <tr key={s.id} onClick={() => navigate(`/principal/students/${s.id}`)} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 transition cursor-pointer group">
                            <td className="p-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.gender === 'F' ? 'from-pink-500 to-rose-500' : 'from-blue-500 to-indigo-500'} flex items-center justify-center text-white font-bold text-sm shadow-sm group-hover:scale-105 transition-transform`}>
                                        {(s.user_details?.first_name?.[0] || '?').toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                            {s.user_details?.first_name} {s.user_details?.last_name}
                                        </p>
                                        <p className="text-[10px] text-slate-500 dark:text-slate-500">DOB: {s.date_of_birth || '—'}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4 text-indigo-600 dark:text-indigo-400 font-bold text-xs">{s.student_id_number || '—'}</td>
                            <td className="p-4 text-slate-600 dark:text-slate-300">{s.grade_level || '—'}</td>
                            <td className="p-4 text-slate-600 dark:text-slate-300">{s.assigned_class || '—'}</td>
                            <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.gender === 'M' ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-pink-50 dark:bg-pink-500/20 text-pink-600 dark:text-pink-400'}`}>{s.gender === 'M' ? 'Male' : 'Female'}</span></td>
                            <td className="p-4 text-slate-500 dark:text-slate-400 text-xs">{s.parent_name || '—'}</td>
                            <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                <button
                                    onClick={() => messageParent(s)}
                                    title={`Message parent of ${s.user_details?.first_name}`}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold transition-all"
                                >
                                    <MessageSquare size={12} className="hover:scale-110 transition-transform" />
                                    Message Parent
                                </button>
                            </td>
                        </tr>
                    ))}</tbody>
                </table>
                {filtered.length === 0 && <p className="text-center py-8 text-slate-500 font-medium">No students match.</p>}
                {filtered.length > 50 && <p className="text-center py-3 text-xs text-slate-500 font-medium">Showing 50 of {filtered.length} students</p>}
            </div>
        </div>
    );
}

export default PrincipalStudents;
