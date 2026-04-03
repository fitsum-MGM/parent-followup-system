import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/TeacherHelpers';
import { BookOpen } from 'lucide-react';

function TeacherOverview() {
    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: att = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const loading = loadingS || loadingA;

    const classes = students.reduce((acc, s) => {
        const cls = s.assigned_class || 'Unassigned';
        acc[cls] = (acc[cls] || 0) + 1;
        return acc;
    }, {});

    const present = att.filter(a => a.status === 'PRESENT').length;
    const absent = att.filter(a => a.status === 'ABSENT').length;
    const attStats = { present, absent, rate: att.length ? Math.round(present / att.length * 100) + '%' : '—' };
    const total = students.length;

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 mb-2 tracking-tight">Teacher Overview</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-10">Your daily class snapshot and vital statistics.</p>
            {loading ? <Spinner /> : (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                        {[
                            ['Classes', Object.keys(classes).length, 'text-purple-600 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20'],
                            ['Students', total, 'text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/20'],
                            ['Att. Rate', attStats.rate, 'text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20'],
                            ['Absences', attStats.absent, 'text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20'],
                        ].map(([l, v, cls]) => (
                            <div key={l} className={`relative group p-6 rounded-3xl backdrop-blur-xl border shadow-xl overflow-hidden hover:shadow-2xl hover:border-indigo-300 dark:hover:border-white/30 transition-all duration-300 ${cls}`}>
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 dark:from-white/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative z-10 text-center">
                                    <div className="text-4xl font-black mb-2 tracking-tight">{v}</div>
                                    <div className="text-xs font-bold uppercase tracking-widest opacity-80">{l}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-3"><BookOpen className="text-indigo-500" size={24} /> My Assigned Classes</h2>
                    {Object.keys(classes).length === 0 ? <Empty msg="No classes assigned." /> :
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {Object.entries(classes).map(([cls, count], i) => (
                                <div key={i} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-200 dark:border-white/10 shadow-xl hover:shadow-2xl hover:border-indigo-500/30 transition-all duration-300 group">
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100 dark:border-white/5">
                                        <h3 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-fuchsia-600 dark:group-hover:from-indigo-300 dark:group-hover:to-fuchsia-300 transition-all">{cls}</h3>
                                        <span className="bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-widest">Active Class</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold border border-slate-200 dark:border-white/5">
                                            {count}
                                        </div>
                                        <div className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Students <br /> Enrolled</div>
                                    </div>
                                </div>
                            ))}
                        </div>}
                </>
            )}
        </div>
    );
}

export default TeacherOverview;
