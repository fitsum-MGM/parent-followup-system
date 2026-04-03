import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg, attBadge } from '../../components/Shared/TeacherHelpers';
import { CalendarCheck, Clock, Filter, Users, Check, X, AlertTriangle, ShieldCheck } from 'lucide-react';

function ManageAttendance() {
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: assignments = [], isLoading: loadingA } = useFetchData(['teacher-assignments'], '/academics/teacher-assignments/');
    const { data: historyData = [], isLoading: loadingH } = useFetchData(['attendance'], '/academics/attendance/');
    const { mutate: createAttendance } = useCreateData('/academics/attendance/', ['attendance']);

    const [classFilter, setClassFilter] = useState('');
    const [attendanceMap, setAttendanceMap] = useState({});
    const [msg, setMsg] = useState('');
    const [saving, setSaving] = useState(false);

    // Only HOMEROOM assignments allow attendance
    const homeroomAssignments = useMemo(() =>
        assignments.filter(a => a.role === 'HOMEROOM' && a.is_active),
        [assignments]
    );

    // Unique class list from HOMEROOM assignments only
    const classOptions = useMemo(() =>
        [...new Set(homeroomAssignments.map(a => a.classroom_name).filter(Boolean))].sort(),
        [homeroomAssignments]
    );

    const activeClass = classFilter || classOptions[0] || '';

    // Students in selected class
    const visibleStudents = useMemo(() =>
        students.filter(s => (s.assigned_class || s.classroom_name) === activeClass),
        [students, activeClass]
    );

    // Initialize attendance map when class changes
    useMemo(() => {
        setAttendanceMap(prev => {
            const updated = { ...prev };
            visibleStudents.forEach(s => {
                if (!updated[s.id]) updated[s.id] = 'PRESENT';
            });
            return updated;
        });
    }, [activeClass, visibleStudents.length]);

    const setStatus = (studentId, status) => {
        setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
    };

    const markAll = (status) => {
        const map = {};
        visibleStudents.forEach(s => { map[s.id] = status; });
        setAttendanceMap(prev => ({ ...prev, ...map }));
    };

    const saveAll = async () => {
        setSaving(true);
        const today = new Date().toISOString().split('T')[0];
        let success = 0, errors = 0;

        for (const student of visibleStudents) {
            const status = attendanceMap[student.id] || 'PRESENT';
            try {
                await new Promise((resolve, reject) => {
                    createAttendance({ student: student.id, date: today, status }, { onSuccess: resolve, onError: reject });
                });
                success++;
            } catch { errors++; }
        }

        setSaving(false);
        setMsg(errors === 0 ? `✅ Attendance saved for ${success} student${success !== 1 ? 's' : ''}!` : `⚠️ Saved ${success}, failed ${errors}.`);
        setTimeout(() => setMsg(''), 4000);
    };

    // Recent history filtered by class
    const history = useMemo(() => {
        const studentIds = new Set(visibleStudents.map(s => s.id));
        return historyData.filter(r => studentIds.has(r.student)).slice(0, 30);
    }, [historyData, visibleStudents]);

    const statusColors = {
        PRESENT: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
        ABSENT: 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300 border-red-200 dark:border-red-500/30',
        LATE: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
    };
    const statusIcons = { PRESENT: <Check size={14} />, ABSENT: <X size={14} />, LATE: <AlertTriangle size={14} /> };

    if (loadingS || loadingA) return <Spinner />;

    // If teacher has no HOMEROOM assignments, show message
    if (homeroomAssignments.length === 0) {
        return (
            <div className="p-4 sm:p-8 lg:p-12 relative z-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-6">
                    Record Attendance
                </h2>
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl p-12 text-center">
                    <ShieldCheck size={48} className="mx-auto text-amber-500 mb-4" />
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Homeroom Teacher Access Required</h3>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        Only homeroom teachers (name callers) can record attendance. You are currently assigned as a <strong>course teacher</strong>.
                        Contact the principal or admin if you believe this is incorrect.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-3">
                Record Attendance
            </h2>

            {/* Class filter bar */}
            <div className="flex items-center gap-2 mb-6 flex-wrap">
                <Filter size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Homeroom Class:</span>
                <div className="flex flex-wrap gap-2">
                    {classOptions.map(c => {
                        const count = students.filter(s => (s.assigned_class || s.classroom_name) === c).length;
                        return (
                            <button key={c} onClick={() => setClassFilter(c)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeClass === c ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'}`}>
                                {c} <span className="ml-1 opacity-60">({count})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Mark Attendance */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                        <CalendarCheck className="text-indigo-500" size={24} /> Today's Attendance
                    </h3>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold mb-4 flex items-center gap-1.5">
                        <Users size={12} /> {visibleStudents.length} student{visibleStudents.length !== 1 ? 's' : ''} in <span className="underline">{activeClass}</span>
                    </p>

                    {msg && <StatusMsg msg={msg} />}

                    {/* Quick mark all */}
                    <div className="flex gap-2 mb-4">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest self-center mr-1">Mark All:</span>
                        {['PRESENT', 'ABSENT', 'LATE'].map(opt => (
                            <button key={opt} onClick={() => markAll(opt)}
                                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${statusColors[opt]}`}>
                                {opt}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        {visibleStudents.length === 0 ? <Empty msg="No students in this class." /> :
                            visibleStudents.map((s, i) => {
                                const currentStatus = attendanceMap[s.id] || 'PRESENT';
                                return (
                                    <div key={s.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="text-xs font-bold text-slate-400 w-6 text-right">{i + 1}</span>
                                            <div className="min-w-0">
                                                <div className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                                                    {s.user_details?.first_name || 'Student'} {s.user_details?.last_name || ''}
                                                </div>
                                                <div className="text-[10px] text-slate-400">#{s.student_id_number || s.id}</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1.5 flex-shrink-0">
                                            {['PRESENT', 'ABSENT', 'LATE'].map(opt => (
                                                <button key={opt} onClick={() => setStatus(s.id, opt)}
                                                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all border ${currentStatus === opt ? statusColors[opt] : 'bg-white dark:bg-white/5 text-slate-400 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'}`}
                                                    title={opt}>
                                                    {statusIcons[opt]}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>

                    {visibleStudents.length > 0 && (
                        <button onClick={saveAll} disabled={saving}
                            className="w-full py-4 mt-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-indigo-500/25 active:scale-[0.98] disabled:opacity-50">
                            {saving ? 'Saving...' : `Save Attendance for ${visibleStudents.length} Students`}
                        </button>
                    )}
                </div>

                {/* Recent Records */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-3">
                        <Clock className="text-indigo-500" size={24} /> Recent Records
                        <span className="text-xs font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-full">{activeClass}</span>
                    </h3>
                    <p className="text-[10px] text-slate-400 mb-4">{history.length} recent entr{history.length !== 1 ? 'ies' : 'y'}</p>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {history.length === 0 ? <Empty msg="No records yet." />
                            : history.map(rec => {
                                const st = students.find(s => s.id === rec.student);
                                const name = st ? `${st.user_details?.first_name || ''} ${st.user_details?.last_name || ''}`.trim() : `Student #${rec.student}`;
                                return (
                                    <div key={rec.id} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
                                        <div>
                                            <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{name}</div>
                                            <span className="text-xs font-medium text-slate-500">{rec.date}</span>
                                        </div>
                                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${attBadge[rec.status] || 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}>
                                            {rec.status}
                                        </span>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ManageAttendance;
