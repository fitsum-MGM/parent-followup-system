import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState, useMemo } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Users, Calendar, TrendingUp, ClipboardList, GraduationCap, AlertTriangle, RefreshCw, BookOpen, Shield, ShieldOff, BarChart3, Award, UserX, Clock, ArrowUpRight, ArrowDownRight, Target, Layers, PieChart } from 'lucide-react';

function SystemReports() {
    const { data: users = [], isLoading: loadingU, refetch: refU } = useFetchData(['users'], '/users/list/');
    const { data: attendance = [], isLoading: loadingA, refetch: refA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG, refetch: refG } = useFetchData(['grades'], '/academics/grades/');
    const { data: behavior = [], isLoading: loadingB, refetch: refB } = useFetchData(['behavior'], '/academics/behavior/');
    const { data: subjects = [], isLoading: loadingS, refetch: refS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: classrooms = [], isLoading: loadingC, refetch: refC } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: students = [], isLoading: loadingSt, refetch: refSt } = useFetchData(['students'], '/students/');

    const loading = loadingU || loadingA || loadingG || loadingB || loadingS || loadingC || loadingSt;

    const analytics = useMemo(() => {
        if (loading) return null;

        // ── Summary Stats ────────────────────────────────────────────
        const totalUsers = users.length;
        const activeUsers = users.filter(u => u.is_active).length;
        const suspendedUsers = users.filter(u => !u.is_active).length;
        const attRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100) : 0;
        const absentRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'ABSENT').length / attendance.length * 100) : 0;
        const lateRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'LATE').length / attendance.length * 100) : 0;
        const avgGrade = grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score || 0), 0) / grades.length).toFixed(1) : '0';
        const maxGrade = grades.length ? Math.max(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';
        const minGrade = grades.length ? Math.min(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';

        // ── Role Breakdown ───────────────────────────────────────────
        const allRoles = ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD', 'TEACHER', 'LIBRARIAN', 'REGISTRAR', 'PARENT', 'STUDENT'];
        const roleBreakdown = allRoles.map(r => ({ role: r, count: users.filter(u => u.role === r).length })).filter(r => r.count > 0);

        // ── Subject Performance ──────────────────────────────────────
        const subjectMap = {};
        grades.forEach(g => {
            const subj = g.subject || 'Unknown';
            if (!subjectMap[subj]) subjectMap[subj] = [];
            subjectMap[subj].push(parseFloat(g.score || 0));
        });
        const subjectPerformance = Object.entries(subjectMap).map(([name, scores]) => ({
            name,
            avg: (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1),
            max: Math.max(...scores).toFixed(1),
            min: Math.min(...scores).toFixed(1),
            count: scores.length,
            passing: scores.filter(s => s >= 50).length,
            failing: scores.filter(s => s < 50).length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

        // ── Grade Distribution ───────────────────────────────────────
        const gradeRanges = [
            { label: 'A (90-100)', min: 90, max: 100, color: 'from-emerald-500 to-teal-400' },
            { label: 'B (80-89)', min: 80, max: 89, color: 'from-blue-500 to-indigo-400' },
            { label: 'C (70-79)', min: 70, max: 79, color: 'from-purple-500 to-violet-400' },
            { label: 'D (60-69)', min: 60, max: 69, color: 'from-amber-500 to-orange-400' },
            { label: 'F (0-59)', min: 0, max: 59, color: 'from-red-500 to-rose-400' },
        ];
        const gradeDistribution = gradeRanges.map(r => ({
            ...r,
            count: grades.filter(g => { const s = parseFloat(g.score || 0); return s >= r.min && s <= r.max; }).length,
        }));

        // ── Top Performers ───────────────────────────────────────────
        const studentGrades = {};
        grades.forEach(g => {
            const sid = g.student;
            if (!studentGrades[sid]) studentGrades[sid] = { scores: [], name: g.student_name || `Student #${sid}` };
            studentGrades[sid].scores.push(parseFloat(g.score || 0));
        });
        const studentAverages = Object.entries(studentGrades).map(([id, data]) => ({
            id,
            name: data.name,
            avg: (data.scores.reduce((a, b) => a + b, 0) / data.scores.length).toFixed(1),
            subjects: data.scores.length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));
        const topPerformers = studentAverages.slice(0, 5);
        const atRiskStudents = studentAverages.filter(s => parseFloat(s.avg) < 50).slice(0, 5);

        // ── Gender Distribution ──────────────────────────────────────
        const maleStudents = students.filter(s => s.gender === 'M').length;
        const femaleStudents = students.filter(s => s.gender === 'F').length;

        // ── Classroom Stats ──────────────────────────────────────────
        const classroomStats = classrooms.map(cr => ({
            name: cr.name,
            grade: cr.grade_level,
            section: cr.section,
            capacity: cr.capacity,
            enrolled: cr.student_count || 0,
            occupancy: cr.capacity ? Math.round((cr.student_count || 0) / cr.capacity * 100) : 0,
        }));

        return {
            totalUsers, activeUsers, suspendedUsers,
            attRate, absentRate, lateRate,
            avgGrade, maxGrade, minGrade,
            roleBreakdown, subjectPerformance,
            gradeDistribution, topPerformers, atRiskStudents,
            maleStudents, femaleStudents,
            classroomStats, studentAverages,
            totalAttendance: attendance.length,
            totalGrades: grades.length,
            totalBehavior: behavior.length,
            totalSubjects: subjects.length,
            totalClassrooms: classrooms.length,
            totalStudents: students.length,
        };
    }, [users, attendance, grades, behavior, subjects, classrooms, students, loading]);

    if (loading || !analytics) return <div className="p-8"><Spinner /></div>;

    const card = 'bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-white/10 shadow-xl';
    const barColors = {
        ADMIN: 'from-red-500 to-rose-400', PRINCIPAL: 'from-purple-600 to-fuchsia-500',
        DEPARTMENT_HEAD: 'from-amber-500 to-orange-400', TEACHER: 'from-indigo-600 to-purple-500',
        LIBRARIAN: 'from-teal-500 to-cyan-400', REGISTRAR: 'from-sky-500 to-blue-400',
        PARENT: 'from-emerald-500 to-teal-400', STUDENT: 'from-blue-500 to-cyan-400',
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 sm:gap-4 mb-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">System Reports</h2>
                <button onClick={() => { refU(); refA(); refG(); refB(); refS(); refC(); refSt(); }} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-8 sm:mb-10">Deep analytics and insights across the entire school platform.</p>

            {/* ─── KPI Summary Cards ──────────────────────────────────────────── */}
            <div className="grid grid-cols-2 min-[500px]:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 mb-8 sm:mb-10">
                {[
                    ['Total Users', analytics.totalUsers, 'text-indigo-600 dark:text-indigo-300', <Users className="text-indigo-500" size={22} />],
                    ['Active', analytics.activeUsers, 'text-emerald-600 dark:text-emerald-300', <Shield className="text-emerald-500" size={22} />],
                    ['Suspended', analytics.suspendedUsers, 'text-red-600 dark:text-red-300', <ShieldOff className="text-red-500" size={22} />],
                    ['Students', analytics.totalStudents, 'text-blue-600 dark:text-blue-300', <GraduationCap className="text-blue-500" size={22} />],
                    ['Classrooms', analytics.totalClassrooms, 'text-violet-600 dark:text-violet-300', <Layers className="text-violet-500" size={22} />],
                    ['Subjects', analytics.totalSubjects, 'text-fuchsia-600 dark:text-fuchsia-300', <BookOpen className="text-fuchsia-500" size={22} />],
                    ['Att. Rate', analytics.attRate + '%', 'text-teal-600 dark:text-teal-300', <TrendingUp className="text-teal-500" size={22} />],
                    ['Avg Grade', analytics.avgGrade + '%', 'text-purple-600 dark:text-purple-300', <Target className="text-purple-500" size={22} />],
                    ['Grades Posted', analytics.totalGrades, 'text-rose-600 dark:text-rose-300', <ClipboardList className="text-rose-500" size={22} />],
                    ['Behavior Notes', analytics.totalBehavior, 'text-amber-600 dark:text-amber-300', <AlertTriangle className="text-amber-500" size={22} />],
                ].map(([label, value, cls, icon]) => (
                    <div key={label} className="relative group p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-lg overflow-hidden hover:border-indigo-500/30 transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 dark:from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative z-10">
                            <span className="opacity-60 block mb-2">{icon}</span>
                            <div className={`text-2xl sm:text-3xl font-black ${cls} mb-0.5 tracking-tight`}>{value}</div>
                            <div className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">{label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ─── Row 1: User Role + Attendance ─────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><Users className="text-indigo-500" size={22} /> User Role Breakdown</h3>
                    <div className="space-y-4">
                        {analytics.roleBreakdown.map(rb => {
                            const pct = analytics.totalUsers ? Math.round(rb.count / analytics.totalUsers * 100) : 0;
                            return (
                                <div key={rb.role}>
                                    <div className="flex justify-between items-end mb-1.5">
                                        <span className="font-bold text-slate-600 dark:text-slate-300 tracking-wide text-xs">{rb.role.replace('_', ' ')}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{rb.count}</span>
                                            <span className="text-[10px] font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md">{pct}%</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-800/50 rounded-full h-2.5 border border-slate-200 dark:border-white/5 overflow-hidden">
                                        <div className={`h-full rounded-full bg-gradient-to-r ${barColors[rb.role] || 'from-slate-500 to-slate-400'} transition-all duration-1000 ease-out`} style={{ width: pct + '%' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><TrendingUp className="text-emerald-500" size={22} /> Attendance Breakdown</h3>
                    <div className="space-y-5">
                        {[
                            ['PRESENT', analytics.attRate, 'from-emerald-500 to-teal-400', 'text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'],
                            ['ABSENT', analytics.absentRate, 'from-red-500 to-rose-400', 'text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'],
                            ['LATE', analytics.lateRate, 'from-amber-500 to-orange-400', 'text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20'],
                        ].map(([status, pct, barColor, badgeClass]) => {
                            const count = attendance.filter(a => a.status === status).length;
                            return (
                                <div key={status}>
                                    <div className="flex justify-between items-end mb-1.5">
                                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md border ${badgeClass}`}>{status}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{count}</span>
                                            <span className="text-[11px] font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md">{pct}%</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-800/50 rounded-full h-2.5 border border-slate-200 dark:border-white/5 overflow-hidden">
                                        <div className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-1000 ease-out`} style={{ width: pct + '%' }} />
                                    </div>
                                </div>
                            );
                        })}
                        <div className="pt-3 border-t border-slate-200 dark:border-white/10">
                            <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                                <span>Total Records</span>
                                <span className="font-bold text-slate-800 dark:text-white">{analytics.totalAttendance}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Row 2: Grade Distribution + Gender ────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><BarChart3 className="text-purple-500" size={22} /> Grade Distribution</h3>
                    <div className="space-y-4">
                        {analytics.gradeDistribution.map(gd => {
                            const pct = analytics.totalGrades ? Math.round(gd.count / analytics.totalGrades * 100) : 0;
                            return (
                                <div key={gd.label}>
                                    <div className="flex justify-between items-end mb-1.5">
                                        <span className="font-bold text-slate-600 dark:text-slate-300 text-xs">{gd.label}</span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{gd.count} students</span>
                                            <span className="text-[10px] font-bold text-slate-800 dark:text-white bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-md">{pct}%</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-800/50 rounded-full h-2.5 border border-slate-200 dark:border-white/5 overflow-hidden">
                                        <div className={`h-full rounded-full bg-gradient-to-r ${gd.color} transition-all duration-1000 ease-out`} style={{ width: pct + '%' }} />
                                    </div>
                                </div>
                            );
                        })}
                        <div className="pt-3 border-t border-slate-200 dark:border-white/10 grid grid-cols-3 gap-3">
                            <div className="text-center">
                                <div className="text-lg font-black text-emerald-600 dark:text-emerald-300">{analytics.maxGrade}%</div>
                                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Highest</div>
                            </div>
                            <div className="text-center">
                                <div className="text-lg font-black text-purple-600 dark:text-purple-300">{analytics.avgGrade}%</div>
                                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Average</div>
                            </div>
                            <div className="text-center">
                                <div className="text-lg font-black text-red-600 dark:text-red-300">{analytics.minGrade}%</div>
                                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Lowest</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={card}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><PieChart className="text-pink-500" size={22} /> Student Demographics</h3>
                    <div className="space-y-6">
                        {/* Gender */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">Gender Distribution</h4>
                            <div className="flex gap-4">
                                <div className="flex-1 p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-center">
                                    <div className="text-2xl font-black text-blue-600 dark:text-blue-300">{analytics.maleStudents}</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-500 dark:text-blue-400">Male</div>
                                </div>
                                <div className="flex-1 p-4 rounded-2xl bg-pink-50 dark:bg-pink-500/10 border border-pink-200 dark:border-pink-500/20 text-center">
                                    <div className="text-2xl font-black text-pink-600 dark:text-pink-300">{analytics.femaleStudents}</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-pink-500 dark:text-pink-400">Female</div>
                                </div>
                            </div>
                            {analytics.totalStudents > 0 && (
                                <div className="mt-3 w-full bg-slate-100 dark:bg-slate-800/50 rounded-full h-4 border border-slate-200 dark:border-white/5 overflow-hidden flex">
                                    <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-1000" style={{ width: Math.round(analytics.maleStudents / analytics.totalStudents * 100) + '%' }} />
                                    <div className="h-full bg-gradient-to-r from-pink-500 to-pink-400 transition-all duration-1000" style={{ width: Math.round(analytics.femaleStudents / analytics.totalStudents * 100) + '%' }} />
                                </div>
                            )}
                        </div>
                        {/* Account Status */}
                        <div>
                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">Account Status</h4>
                            <div className="flex gap-4">
                                <div className="flex-1 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-center">
                                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-300">{analytics.activeUsers}</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500 dark:text-emerald-400">Active</div>
                                </div>
                                <div className="flex-1 p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-center">
                                    <div className="text-2xl font-black text-red-600 dark:text-red-300">{analytics.suspendedUsers}</div>
                                    <div className="text-[10px] font-bold uppercase tracking-widest text-red-500 dark:text-red-400">Suspended</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Row 3: Subject Performance Table ──────────────────────────── */}
            {analytics.subjectPerformance.length > 0 && (
                <div className={`${card} mb-6 sm:mb-8`}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><BookOpen className="text-fuchsia-500" size={22} /> Subject Performance Analysis</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-transparent border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider">
                                    <th className="p-3 sm:p-4">Subject</th>
                                    <th className="p-3 sm:p-4 text-center">Avg Score</th>
                                    <th className="p-3 sm:p-4 text-center">Highest</th>
                                    <th className="p-3 sm:p-4 text-center">Lowest</th>
                                    <th className="p-3 sm:p-4 text-center">Grades</th>
                                    <th className="p-3 sm:p-4 text-center">Pass</th>
                                    <th className="p-3 sm:p-4 text-center">Fail</th>
                                    <th className="p-3 sm:p-4">Performance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {analytics.subjectPerformance.map(sp => {
                                    const passRate = sp.count ? Math.round(sp.passing / sp.count * 100) : 0;
                                    return (
                                        <tr key={sp.name} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                            <td className="p-3 sm:p-4 text-slate-800 dark:text-white font-bold">{sp.name}</td>
                                            <td className="p-3 sm:p-4 text-center">
                                                <span className={`font-bold ${parseFloat(sp.avg) >= 70 ? 'text-emerald-600 dark:text-emerald-400' : parseFloat(sp.avg) >= 50 ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'}`}>{sp.avg}%</span>
                                            </td>
                                            <td className="p-3 sm:p-4 text-center text-emerald-600 dark:text-emerald-300 font-medium">{sp.max}%</td>
                                            <td className="p-3 sm:p-4 text-center text-red-600 dark:text-red-300 font-medium">{sp.min}%</td>
                                            <td className="p-3 sm:p-4 text-center text-slate-600 dark:text-slate-300">{sp.count}</td>
                                            <td className="p-3 sm:p-4 text-center"><span className="bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 px-2 py-0.5 rounded-full text-[10px] font-bold">{sp.passing}</span></td>
                                            <td className="p-3 sm:p-4 text-center"><span className="bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300 px-2 py-0.5 rounded-full text-[10px] font-bold">{sp.failing}</span></td>
                                            <td className="p-3 sm:p-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-slate-100 dark:bg-slate-800/50 rounded-full h-2 overflow-hidden">
                                                        <div className={`h-full rounded-full ${passRate >= 80 ? 'bg-emerald-500' : passRate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: passRate + '%' }} />
                                                    </div>
                                                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">{passRate}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* ─── Row 4: Top Performers + At-Risk ───────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
                {analytics.topPerformers.length > 0 && (
                    <div className={card}>
                        <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><Award className="text-amber-500" size={22} /> Top Performers</h3>
                        <div className="space-y-3">
                            {analytics.topPerformers.map((tp, i) => (
                                <div key={tp.id} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${i === 0 ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-600' : i === 1 ? 'bg-slate-200 dark:bg-slate-600/30 text-slate-600 dark:text-slate-300' : i === 2 ? 'bg-orange-100 dark:bg-orange-500/20 text-orange-600' : 'bg-slate-100 dark:bg-white/10 text-slate-500'}`}>
                                        #{i + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-slate-800 dark:text-white text-sm truncate">{tp.name}</div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{tp.subjects} subjects graded</div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <ArrowUpRight size={14} className="text-emerald-500" />
                                        <span className="font-black text-emerald-600 dark:text-emerald-300 text-lg">{tp.avg}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {analytics.atRiskStudents.length > 0 && (
                    <div className={card}>
                        <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><UserX className="text-red-500" size={22} /> At-Risk Students (Avg &lt; 50%)</h3>
                        <div className="space-y-3">
                            {analytics.atRiskStudents.map((ar, i) => (
                                <div key={ar.id} className="flex items-center gap-3 p-3 rounded-2xl bg-red-50/50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/10">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black bg-red-100 dark:bg-red-500/20 text-red-600">
                                        !
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-slate-800 dark:text-white text-sm truncate">{ar.name}</div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{ar.subjects} subjects graded</div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <ArrowDownRight size={14} className="text-red-500" />
                                        <span className="font-black text-red-600 dark:text-red-300 text-lg">{ar.avg}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {analytics.atRiskStudents.length === 0 && (
                    <div className={card}>
                        <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><Award className="text-emerald-500" size={22} /> At-Risk Students</h3>
                        <div className="p-8 text-center">
                            <div className="text-4xl mb-3">🎉</div>
                            <p className="font-bold text-emerald-600 dark:text-emerald-300">No at-risk students!</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">All students are performing above the 50% threshold.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* ─── Row 5: Classroom Occupancy ────────────────────────────────── */}
            {analytics.classroomStats.length > 0 && (
                <div className={`${card} mb-6 sm:mb-8`}>
                    <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-6 flex items-center gap-3"><Layers className="text-violet-500" size={22} /> Classroom Occupancy</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {analytics.classroomStats.map(cr => (
                            <div key={cr.name} className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="font-bold text-slate-800 dark:text-white text-base">{cr.name}</div>
                                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{cr.grade} — Section {cr.section}</div>
                                    </div>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cr.occupancy > 90 ? 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300' : cr.occupancy > 70 ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300' : 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'}`}>{cr.occupancy}%</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-800/50 rounded-full h-2.5 overflow-hidden mb-2">
                                    <div className={`h-full rounded-full transition-all duration-1000 ${cr.occupancy > 90 ? 'bg-red-500' : cr.occupancy > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: cr.occupancy + '%' }} />
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{cr.enrolled} / {cr.capacity} students</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default SystemReports;
