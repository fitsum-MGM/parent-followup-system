import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetchData } from '../../hooks/useApi';
import { Spinner, Empty, sc } from '../../components/Shared/PrincipalHelpers';
import { User, ArrowLeft, GraduationCap, MapPin, Mail, Phone, Calendar as CalIcon, Activity, BookOpen, Clock } from 'lucide-react';

export default function PrincipalStudentDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    // Fetch student info
    const { data: student, isLoading: loadingStudent } = useFetchData(['student', id], `/students/${id}/`);

    // Fetch student's grades, attendance, behavior
    const { data: grades = [], isLoading: loadingGrades } = useFetchData(['grades', id], `/academics/grades/?student_id=${id}`);
    const { data: attendance = [], isLoading: loadingAtt } = useFetchData(['attendance', id], `/academics/attendance/?student_id=${id}`);
    const { data: behavior = [], isLoading: loadingBeh } = useFetchData(['behavior', id], `/academics/behavior/?student_id=${id}`);

    const attStats = useMemo(() => {
        const total = attendance.length;
        const present = attendance.filter(a => a.status === 'Present').length;
        const absent = attendance.filter(a => a.status === 'Absent').length;
        const late = attendance.filter(a => a.status === 'Late').length;
        const rate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
        return { total, present, absent, late, rate };
    }, [attendance]);

    const avgGrade = useMemo(() => {
        if (grades.length === 0) return 0;
        const sum = grades.reduce((acc, g) => acc + parseFloat(g.score), 0);
        return (sum / grades.length).toFixed(1);
    }, [grades]);

    if (loadingStudent || loadingGrades || loadingAtt || loadingBeh) {
        return <div className="p-8"><Spinner /></div>;
    }

    if (!student || !student.user_details) {
        return <div className="p-8"><Empty msg="Student not found." /></div>;
    }

    const u = student.user_details;
    const isFemale = student.gender === 'F';
    const avatarColor = isFemale ? 'from-pink-500 to-rose-500' : 'from-blue-500 to-indigo-500';

    return (
        <div className="p-4 sm:p-8">
            <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-amber-600 transition-colors">
                <ArrowLeft size={16} /> Back to Directory
            </button>

            {/* Header Profile Card */}
            <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200 dark:border-white/10 mb-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-center sm:items-start relative z-10">

                    {/* Avatar */}
                    <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-5xl font-black shadow-lg shadow-${isFemale ? 'pink' : 'blue'}-500/30 flex-shrink-0`}>
                        {u.first_name?.[0]?.toUpperCase()}
                    </div>

                    {/* Info */}
                    <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                            <h2 className="text-3xl font-black text-slate-800 dark:text-white">
                                {u.first_name} {u.last_name}
                            </h2>
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30">
                                {student.student_id_number || `ID: ${student.id}`}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm font-medium text-slate-500 dark:text-slate-400 mb-6">
                            <span className="flex items-center gap-1.5"><GraduationCap size={16} className="text-amber-500" /> {student.grade_level || 'No Grade'} — {student.classroom_name || 'No Class'}</span>
                            <span className="flex items-center gap-1.5"><User size={16} className="text-amber-500" /> {student.gender === 'M' ? 'Male' : student.gender === 'F' ? 'Female' : 'Not specified'}</span>
                            <span className="flex items-center gap-1.5"><CalIcon size={16} className="text-amber-500" /> DOB: {student.date_of_birth || 'N/A'}</span>
                        </div>

                        {/* Contact Chips */}
                        <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                            {student.parent_name && (
                                <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-2">
                                    <span className="text-slate-400">Parent:</span>
                                    <span className="text-slate-700 dark:text-slate-200">{student.parent_name}</span>
                                </div>
                            )}
                            {u.email && (
                                <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-2">
                                    <Mail size={14} className="text-slate-400" /> {u.email}
                                </div>
                            )}
                            {u.phone_number && (
                                <div className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold flex items-center gap-2">
                                    <Phone size={14} className="text-slate-400" /> {u.phone_number}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Three Column Stats / Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* 1. Academic Performance (Grades) */}
                <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <BookOpen className="text-emerald-500" size={20} /> Academic Grades
                        </h3>
                        <div className="text-center px-4 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                            <span className="block text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Average</span>
                            <span className="block text-lg font-black text-emerald-700 dark:text-emerald-300">{avgGrade}%</span>
                        </div>
                    </div>

                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                        {grades.length === 0 ? <Empty msg="No grades recorded." /> : grades.map(g => (
                            <div key={g.id} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                <div>
                                    <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{g.subject}</div>
                                    <div className="text-[10px] text-slate-400 uppercase tracking-widest">{new Date(g.date_recorded).toLocaleDateString()}</div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${sc(parseFloat(g.score))}`}>
                                    {parseFloat(g.score).toFixed(1)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Attendance Summary */}
                <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Clock className="text-blue-500" size={20} /> Attendance
                        </h3>
                        <div className="text-center px-4 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20">
                            <span className="block text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Rate</span>
                            <span className="block text-lg font-black text-blue-700 dark:text-blue-300">{attStats.rate}%</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-6 text-center">
                        <div className="bg-emerald-50 dark:bg-emerald-500/10 rounded-xl p-3 border border-emerald-100 dark:border-emerald-500/20">
                            <div className="text-xl font-black text-emerald-600">{attStats.present}</div>
                            <div className="text-[10px] font-bold text-emerald-600/70 uppercase tracking-wider">Present</div>
                        </div>
                        <div className="bg-rose-50 dark:bg-rose-500/10 rounded-xl p-3 border border-rose-100 dark:border-rose-500/20">
                            <div className="text-xl font-black text-rose-600">{attStats.absent}</div>
                            <div className="text-[10px] font-bold text-rose-600/70 uppercase tracking-wider">Absent</div>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-500/10 rounded-xl p-3 border border-amber-100 dark:border-amber-500/20">
                            <div className="text-xl font-black text-amber-600">{attStats.late}</div>
                            <div className="text-[10px] font-bold text-amber-600/70 uppercase tracking-wider">Late</div>
                        </div>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {attendance.length === 0 ? <p className="text-xs text-slate-500 text-center">No recent records.</p> : attendance.slice(0, 10).map(a => (
                            <div key={a.id} className="flex justify-between items-center px-3 py-2 rounded-lg bg-slate-50 dark:bg-white/5 text-xs font-semibold">
                                <span className="text-slate-600 dark:text-slate-400">{new Date(a.date).toLocaleDateString()}</span>
                                <span className={
                                    a.status === 'Present' ? 'text-emerald-500' :
                                        a.status === 'Absent' ? 'text-rose-500' : 'text-amber-500'
                                }>{a.status}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3. Behavior & Discipline */}
                <div className="bg-white dark:bg-slate-900/60 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-6">
                        <Activity className="text-purple-500" size={20} /> Behavior Notes
                    </h3>

                    <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                        {behavior.length === 0 ? <Empty msg="Clean record! No behavior notes." /> : behavior.map(b => (
                            <div key={b.id} className="p-4 rounded-2xl bg-white dark:bg-slate-800 border-l-4 border-l-purple-500 shadow-sm border border-slate-200 dark:border-white/5 relative">
                                <span className={`absolute top-3 right-3 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${b.sentiment === 'POSITIVE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' :
                                        b.sentiment === 'NEGATIVE' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' :
                                            'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300'
                                    }`}>
                                    {b.sentiment}
                                </span>
                                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 pr-16 mb-2">{b.note}</p>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <span>{new Date(b.date_recorded).toLocaleDateString()}</span>
                                    {b.recorded_by_name && <><span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span> <span>By {b.recorded_by_name}</span></>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
