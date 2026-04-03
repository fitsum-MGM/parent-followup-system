import React, { useState, useMemo, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg, sc } from '../../components/Shared/TeacherHelpers';
import { Filter, Users, BookOpen, Save, Lock, Trash2, Edit } from 'lucide-react';

function ManageGrades() {
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: assignments = [], isLoading: loadingA } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: history = [] } = useFetchData(['grades'], '/academics/grades/');
    const { mutate: createGrade } = useCreateData('/academics/grades/', ['grades']);
    const { mutate: deleteGrade } = useDeleteData(id => `/academics/grades/${id}/`, ['grades']);

    const [classFilter, setClassFilter] = useState('');
    const [subject, setSubject] = useState('');
    const [scores, setScores] = useState({});
    const [msg, setMsg] = useState('');
    const [saving, setSaving] = useState(false);

    // Get active assignments
    const activeAssignments = useMemo(() => assignments.filter(a => a.is_active), [assignments]);

    // Build class options with role info
    const classEntries = useMemo(() => {
        const map = new Map();
        activeAssignments.forEach(a => {
            if (!a.classroom_name) return;
            if (!map.has(a.classroom_name)) {
                map.set(a.classroom_name, { name: a.classroom_name, roles: [], subjects: [] });
            }
            const entry = map.get(a.classroom_name);
            if (!entry.roles.includes(a.role)) entry.roles.push(a.role);
            if (a.role === 'COURSE' && a.subject_name && !entry.subjects.includes(a.subject_name)) {
                entry.subjects.push(a.subject_name);
            }
        });
        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [activeAssignments]);

    const classOptions = classEntries.map(c => c.name);
    const activeClass = classFilter || classOptions[0] || '';
    const activeClassEntry = classEntries.find(c => c.name === activeClass);
    const isHomeroom = activeClassEntry?.roles.includes('HOMEROOM');
    const allowedSubjects = activeClassEntry?.subjects || [];

    // Students filtered by class
    const visibleStudents = useMemo(() =>
        students.filter(s => (s.assigned_class || s.classroom_name) === activeClass),
        [students, activeClass]
    );

    // Available subjects for this class
    const subjectOptions = useMemo(() => {
        if (isHomeroom) return subjects; // Homeroom can grade all subjects
        // Course teacher: only their assigned subjects for this class
        return subjects.filter(s => allowedSubjects.includes(s.name));
    }, [subjects, isHomeroom, allowedSubjects]);

    // Auto-select subject if course teacher has only one
    useEffect(() => {
        if (!isHomeroom && subjectOptions.length === 1 && !subject) {
            setSubject(subjectOptions[0].name);
        }
    }, [subjectOptions, isHomeroom, subject]);

    const studentNameMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            map[s.id] = `${s.user_details?.first_name || ''} ${s.user_details?.last_name || ''}`.trim() || `Student #${s.id}`;
        });
        return map;
    }, [students]);

    const studentClassMap = useMemo(() => {
        const map = {};
        students.forEach(s => { map[s.id] = s.assigned_class || s.classroom_name || '—'; });
        return map;
    }, [students]);

    const filteredHistory = useMemo(() =>
        history.filter(g => studentClassMap[g.student] === activeClass),
        [history, activeClass, studentClassMap]
    );

    // Build map of existing grades: { studentId: { subjectName: score } }
    const existingGradeMap = useMemo(() => {
        const map = {};
        history.forEach(g => {
            if (!map[g.student]) map[g.student] = {};
            map[g.student][g.subject] = g.score;
        });
        return map;
    }, [history]);

    // Pre-fill scores when subject changes
    useEffect(() => {
        if (!subject) return;
        const prefilled = {};
        visibleStudents.forEach(s => {
            const existing = existingGradeMap[s.id]?.[subject];
            if (existing !== undefined) prefilled[s.id] = String(existing);
        });
        setScores(prefilled);
    }, [subject, activeClass, visibleStudents.length, existingGradeMap]);

    const setScore = (studentId, value) => setScores(prev => ({ ...prev, [studentId]: value }));

    const saveAll = async () => {
        if (!subject) {
            setMsg('❌ Please select a subject first.'); setTimeout(() => setMsg(''), 3000); return;
        }
        const studentsWithScores = visibleStudents.filter(s => scores[s.id] && scores[s.id] !== '');
        if (studentsWithScores.length === 0) {
            setMsg('❌ Please enter at least one score.'); setTimeout(() => setMsg(''), 3000); return;
        }

        setSaving(true);
        let success = 0, errors = 0;
        for (const student of studentsWithScores) {
            try {
                await new Promise((resolve, reject) => {
                    createGrade({ student: student.id, subject, score: parseFloat(scores[student.id]) }, { onSuccess: resolve, onError: reject });
                });
                success++;
            } catch { errors++; }
        }
        setSaving(false);
        const newCount = studentsWithScores.filter(s => !existingGradeMap[s.id]?.[subject]).length;
        const editCount = studentsWithScores.length - newCount;
        const parts = [];
        if (newCount > 0) parts.push(`${newCount} new`);
        if (editCount > 0) parts.push(`${editCount} updated`);
        setMsg(errors === 0 ? `✅ ${parts.join(', ')} grade${studentsWithScores.length !== 1 ? 's' : ''} saved!` : `⚠️ Saved ${success}, failed ${errors}.`);
        setTimeout(() => setMsg(''), 4000);
    };

    if (loadingS || loadingA) return <Spinner />;

    if (classEntries.length === 0) {
        return (
            <div className="p-4 sm:p-8 lg:p-12 relative z-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-6">Manage Grades</h2>
                <Empty msg="No classes assigned to you." />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-3">
                Manage Grades
            </h2>

            {/* Class filter bar */}
            <div className="flex items-center gap-2 mb-6 flex-wrap">
                <Filter size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Class:</span>
                <div className="flex flex-wrap gap-2">
                    {classEntries.map(c => {
                        const count = students.filter(s => (s.assigned_class || s.classroom_name) === c.name).length;
                        const roleLabel = c.roles.includes('HOMEROOM') ? '🏠' : '📚';
                        return (
                            <button key={c.name} onClick={() => { setClassFilter(c.name); setScores({}); setSubject(''); }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeClass === c.name ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'}`}>
                                {roleLabel} {c.name} <span className="ml-1 opacity-60">({count})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Role indicator */}
            <div className={`mb-4 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 ${isHomeroom ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20'}`}>
                {isHomeroom ? (
                    <><span>🏠</span> Homeroom Teacher — You can grade all subjects for {activeClass}</>
                ) : (
                    <><Lock size={12} /> Course Teacher — You can only grade: <strong>{allowedSubjects.join(', ')}</strong></>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Enter Grades */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                        <BookOpen className="text-emerald-500" size={24} /> Enter Grades
                    </h3>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold mb-4 flex items-center gap-1.5">
                        <Users size={12} /> {visibleStudents.length} student{visibleStudents.length !== 1 ? 's' : ''} in <span className="underline">{activeClass}</span>
                    </p>

                    {msg && <StatusMsg msg={msg} />}

                    {/* Subject selector */}
                    <div className="mb-4">
                        {subjectOptions.length === 1 && !isHomeroom ? (
                            <div className="w-full p-3.5 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white font-medium flex items-center gap-2">
                                <Lock size={14} className="text-amber-500" /> {subjectOptions[0].name} <span className="text-xs text-slate-400">(locked to your assigned subject)</span>
                            </div>
                        ) : (
                            <select
                                className="w-full p-3.5 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white focus:ring-2 focus:ring-emerald-500/50 focus:outline-none transition-all appearance-none font-medium"
                                value={subject} onChange={e => setSubject(e.target.value)}>
                                <option value="" className="text-slate-800">— Select subject —</option>
                                {subjectOptions.map(s => <option key={s.id} value={s.name} className="text-slate-800">{s.name}</option>)}
                            </select>
                        )}
                    </div>

                    {/* Student score table */}
                    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                        {visibleStudents.length === 0 ? <Empty msg="No students in this class." /> :
                            visibleStudents.map((s, i) => {
                                const hasExisting = subject && existingGradeMap[s.id]?.[subject] !== undefined;
                                return (
                                    <div key={s.id} className={`flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border hover:bg-slate-100 dark:hover:bg-white/10 transition-colors ${hasExisting ? 'border-amber-300 dark:border-amber-500/40' : 'border-slate-200 dark:border-white/5'}`}>
                                        <span className="text-xs font-bold text-slate-400 w-6 text-right">{i + 1}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate flex items-center gap-1.5">
                                                {s.user_details?.first_name || 'Student'} {s.user_details?.last_name || ''}
                                                {hasExisting && <span className="text-[10px] px-1.5 py-0.5 bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-md font-bold">✏️ edit</span>}
                                            </div>
                                            <div className="text-[10px] text-slate-400">#{s.student_id_number || s.id}</div>
                                        </div>
                                        <div className="flex items-center gap-2 flex-shrink-0">
                                            <input type="number" step="0.01" min="0" max="100"
                                                className={`w-20 p-2 bg-white dark:bg-black/20 border rounded-xl text-slate-800 dark:text-white text-center text-sm font-bold focus:ring-2 focus:outline-none transition-all ${hasExisting ? 'border-amber-300 dark:border-amber-500/40 focus:ring-amber-500/50' : 'border-slate-200 dark:border-white/10 focus:ring-emerald-500/50'}`}
                                                placeholder="0–100" value={scores[s.id] || ''} onChange={e => setScore(s.id, e.target.value)} />
                                            <span className="text-xs text-slate-400 font-bold">%</span>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>

                    {visibleStudents.length > 0 && (
                        <button onClick={saveAll} disabled={saving || !subject}
                            className="w-full py-4 mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-500/25 active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2">
                            <Save size={18} />
                            {saving ? 'Saving...' : `Save Grades for ${visibleStudents.filter(s => scores[s.id] && scores[s.id] !== '').length || 'All'} Students`}
                        </button>
                    )}
                </div>

                {/* Grade History */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-3">
                        <span className="text-2xl">📈</span> Posted Grades
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">{activeClass}</span>
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-4">{filteredHistory.length} record{filteredHistory.length !== 1 ? 's' : ''}</p>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {filteredHistory.length === 0 ? <Empty msg="No grades posted yet." />
                            : filteredHistory.map(g => {
                                const canEdit = isHomeroom || allowedSubjects.includes(g.subject);
                                return (
                                    <div key={g.id} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors group">
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{g.subject}</div>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400">{studentNameMap[g.student] || `#${g.student}`}</span>
                                            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-0.5 uppercase tracking-widest">{new Date(g.date_recorded).toLocaleDateString()}</div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${sc(parseFloat(g.score))}`}>
                                                {parseFloat(g.score).toFixed(1)}%
                                            </span>
                                            {canEdit && (
                                                <button onClick={() => {
                                                    if (window.confirm(`Delete ${g.subject} grade for ${studentNameMap[g.student]}?`)) {
                                                        deleteGrade(g.id);
                                                    }
                                                }} className="opacity-0 group-hover:opacity-100 p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/20 rounded-xl transition-all" title="Delete record">
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ManageGrades;
