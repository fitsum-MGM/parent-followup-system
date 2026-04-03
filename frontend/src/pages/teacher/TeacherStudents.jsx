import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty } from '../../components/Shared/TeacherHelpers';
import { Search, Users, MessageSquare, CalendarCheck, BookOpen, Home, BookMarked } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function TeacherStudents() {
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: assignments = [], isLoading: loadingA } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState('all'); // 'all' | 'homeroom' | 'course'

    // Active assignments
    const activeAssignments = useMemo(() => assignments.filter(a => a.is_active), [assignments]);
    const homeroomAssignments = useMemo(() => activeAssignments.filter(a => a.role === 'HOMEROOM'), [activeAssignments]);
    const courseAssignments = useMemo(() => activeAssignments.filter(a => a.role === 'COURSE'), [activeAssignments]);

    // Classroom names by role
    const homeroomClasses = useMemo(() => new Set(homeroomAssignments.map(a => a.classroom_name)), [homeroomAssignments]);
    const courseClasses = useMemo(() => new Set(courseAssignments.map(a => a.classroom_name)), [courseAssignments]);

    // Subject map for course assignments: className → [subjects]
    const courseSubjectMap = useMemo(() => {
        const map = {};
        courseAssignments.forEach(a => {
            if (!map[a.classroom_name]) map[a.classroom_name] = [];
            if (a.subject_name && !map[a.classroom_name].includes(a.subject_name)) {
                map[a.classroom_name].push(a.subject_name);
            }
        });
        return map;
    }, [courseAssignments]);

    // Categorize students
    const getStudentClass = (s) => s.assigned_class || s.classroom_name || '';

    const homeroomStudents = useMemo(() =>
        students.filter(s => homeroomClasses.has(getStudentClass(s))),
        [students, homeroomClasses]
    );

    const courseStudents = useMemo(() =>
        students.filter(s => courseClasses.has(getStudentClass(s)) && !homeroomClasses.has(getStudentClass(s))),
        [students, courseClasses, homeroomClasses]
    );

    // For "both" — students where teacher is BOTH homeroom and course
    const bothStudents = useMemo(() =>
        students.filter(s => homeroomClasses.has(getStudentClass(s)) && courseClasses.has(getStudentClass(s))),
        [students, homeroomClasses, courseClasses]
    );

    // Which list to show
    const displayStudents = useMemo(() => {
        let list;
        if (tab === 'homeroom') list = homeroomStudents;
        else if (tab === 'course') list = courseStudents;
        else list = students;

        if (!search) return list;
        return list.filter(s => {
            const name = `${s.user_details?.first_name || ''} ${s.user_details?.last_name || ''}`.toLowerCase();
            const cls = getStudentClass(s).toLowerCase();
            return name.includes(search.toLowerCase()) || cls.includes(search.toLowerCase());
        });
    }, [students, homeroomStudents, courseStudents, tab, search]);

    const messageParent = (student) => {
        navigate('/teacher/messages', {
            state: {
                preSelectParentId: student.parent_id || null,
                preSelectParentName: student.parent_name || '',
                studentName: `${student.user_details?.first_name || ''} ${student.user_details?.last_name || ''}`.trim()
            }
        });
    };

    // Determine what role this teacher has for this student's class
    const getRolesForStudent = (s) => {
        const cls = getStudentClass(s);
        const roles = [];
        if (homeroomClasses.has(cls)) roles.push('HOMEROOM');
        if (courseClasses.has(cls)) roles.push('COURSE');
        return roles;
    };

    const loading = loadingS || loadingA;

    const roleBadgeStyle = {
        HOMEROOM: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        COURSE: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 mb-2">
                <Users className="text-indigo-400" size={26} />
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">My Students</h2>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-2.5 py-1 rounded-full">
                    {displayStudents.length} / {students.length}
                </span>
            </div>

            {/* Assignment summary */}
            <div className="flex flex-wrap gap-2 mb-5">
                {homeroomAssignments.length > 0 && (
                    <div className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 flex items-center gap-1.5">
                        <Home size={11} /> Homeroom: {[...homeroomClasses].join(', ')}
                    </div>
                )}
                {courseAssignments.length > 0 && (
                    <div className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 flex items-center gap-1.5">
                        <BookMarked size={11} /> Course: {courseAssignments.map(a => `${a.classroom_name} (${a.subject_name})`).join(', ')}
                    </div>
                )}
            </div>

            {/* Tab bar */}
            <div className="flex gap-2 mb-5 flex-wrap">
                {[
                    { id: 'all', label: `All (${students.length})`, icon: '👥' },
                    { id: 'homeroom', label: `🏠 Homeroom (${homeroomStudents.length})`, show: homeroomAssignments.length > 0 },
                    { id: 'course', label: `📚 Course Only (${courseStudents.length})`, show: courseAssignments.length > 0 },
                ].filter(t => t.show !== false).map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'}`}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium"
                    placeholder="Search by name or class…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {loading ? <Spinner /> : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead><tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                {['#', 'Name', 'Class', 'Role', 'Grade', 'Parent', 'Actions'].map(h => <th key={h} className="p-4 sm:p-5 text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>)}
                            </tr></thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {displayStudents.length === 0 ? <tr><td colSpan={7}><Empty msg="No students found." /></td></tr>
                                    : displayStudents.map((s, i) => {
                                        const roles = getRolesForStudent(s);
                                        const cls = getStudentClass(s);
                                        const subjects = courseSubjectMap[cls] || [];
                                        const isHomeroom = roles.includes('HOMEROOM');
                                        const isCourse = roles.includes('COURSE');

                                        return (
                                            <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors duration-200">
                                                <td className="p-4 sm:p-5 text-slate-400 dark:text-slate-500 font-medium text-sm">{i + 1}</td>
                                                <td className="p-4 sm:p-5 font-bold text-slate-800 dark:text-white tracking-wide">
                                                    {s.user_details?.first_name} {s.user_details?.last_name}
                                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-normal mt-0.5">#{s.student_id_number || s.id}</p>
                                                </td>
                                                <td className="p-4 sm:p-5">
                                                    <span className="bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                                                        {cls || '—'}
                                                    </span>
                                                </td>
                                                <td className="p-4 sm:p-5">
                                                    <div className="flex flex-wrap gap-1">
                                                        {roles.map(r => (
                                                            <span key={r} className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${roleBadgeStyle[r]}`}>
                                                                {r === 'HOMEROOM' ? '🏠 Homeroom' : `📚 ${subjects.join(', ') || 'Course'}`}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="p-4 sm:p-5 text-slate-500 dark:text-slate-400 text-sm font-medium">{s.grade_level || '—'}</td>
                                                <td className="p-4 sm:p-5 text-slate-500 dark:text-slate-400 text-sm">{s.parent_name || '—'}</td>
                                                <td className="p-4 sm:p-5">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {/* Homeroom: Attendance button */}
                                                        {isHomeroom && (
                                                            <button
                                                                onClick={() => navigate('/teacher/attendance')}
                                                                title="Take Attendance"
                                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/40 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-bold transition-all"
                                                            >
                                                                <CalendarCheck size={11} /> Attendance
                                                            </button>
                                                        )}
                                                        {/* Both Homeroom and Course: Grade button */}
                                                        {(isHomeroom || isCourse) && (
                                                            <button
                                                                onClick={() => navigate('/teacher/grades')}
                                                                title={isHomeroom ? "Grade all subjects" : `Grade ${subjects.join(', ')}`}
                                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-500/40 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 text-[10px] font-bold transition-all"
                                                            >
                                                                <BookOpen size={11} /> {isHomeroom ? 'All Grades' : subjects.join(', ')}
                                                            </button>
                                                        )}
                                                        {/* Message parent button */}
                                                        {s.parent_id ? (
                                                            <button
                                                                onClick={() => messageParent(s)}
                                                                title={`Message parent of ${s.user_details?.first_name}`}
                                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/40 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-[10px] font-bold transition-all"
                                                            >
                                                                <MessageSquare size={11} /> Parent
                                                            </button>
                                                        ) : null}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                            </tbody>
                        </table>
                    </div>
                    {displayStudents.length > 0 && (
                        <div className="p-4 border-t border-slate-100 dark:border-white/5 text-center text-xs text-slate-400 dark:text-slate-500">
                            Showing {displayStudents.length} student{displayStudents.length !== 1 ? 's' : ''}
                            {tab !== 'all' && ` — ${tab === 'homeroom' ? '🏠 Homeroom classes' : '📚 Course classes only'}`}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default TeacherStudents;
