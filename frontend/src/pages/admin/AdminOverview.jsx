import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Users, UserSquare2, UserCircle2, Calendar, ClipboardList, TrendingUp, BookOpen, AlertTriangle, Clock, Zap, Settings, Book, RefreshCw } from 'lucide-react';

function AdminOverview() {
    const { data: users = [], isLoading: loadingU, refetch: refU } = useFetchData(['users'], '/users/list/');
    const { data: att = [], isLoading: loadingA, refetch: refA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG, refetch: refG } = useFetchData(['grades'], '/academics/grades/');
    const { data: behavior = [], isLoading: loadingB, refetch: refB } = useFetchData(['behavior'], '/academics/behavior/');

    const loading = loadingU || loadingA || loadingG || loadingB;

    const stats = {
        total: users.length,
        teachers: users.filter(x => x.role === 'TEACHER').length,
        students: users.filter(x => x.role === 'STUDENT').length,
        parents: users.filter(x => x.role === 'PARENT').length,
        admins: users.filter(x => x.role === 'ADMIN').length,
        attRate: att.length ? Math.round(att.filter(x => x.status === 'PRESENT').length / att.length * 100) + '%' : '—',
        attCount: att.length,
        gradesCount: grades.length,
        behaviorCount: behavior.length,
        avgGrade: grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score), 0) / grades.length).toFixed(1) + '%' : '—',
    };

    const recent = [...users].reverse().slice(0, 6);

    const cards = [
        { label: 'Total Users', value: stats.total, icon: <Users size={32} />, c: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Teachers', value: stats.teachers, icon: <UserSquare2 size={32} />, c: 'text-purple-600', bg: 'bg-purple-50' },
        { label: 'Students', value: stats.students, icon: <UserCircle2 size={32} />, c: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Parents', value: stats.parents, icon: <Users size={32} />, c: 'text-emerald-600', bg: 'bg-emerald-50' },
        { label: 'Att. Rate', value: stats.attRate, icon: <Calendar size={32} />, c: 'text-amber-600', bg: 'bg-amber-50' },
        { label: 'Avg Grade', value: stats.avgGrade, icon: <BookOpen size={32} />, c: 'text-slate-700', bg: 'bg-slate-50' },
        { label: 'Behavior Notes', value: stats.behaviorCount, icon: <AlertTriangle size={32} />, c: 'text-orange-600', bg: 'bg-orange-50' },
    ];

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 sm:gap-4 mb-2">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">System Overview</h1>
                <button onClick={() => { refU(); refA(); refG(); refB(); }} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                    <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-8 sm:mb-10">Live metrics across the entire school platform.</p>

            {loading ? <Spinner /> : (
                <>
                    <div className="grid grid-cols-1 min-[400px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-10">
                        {cards.map((c, idx) => (
                            <div key={c.label} className="relative group p-5 sm:p-6 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-xl overflow-hidden hover:border-indigo-500/30 transition-all duration-300">
                                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative z-10 flex flex-col h-full justify-between">
                                    <span className={`${c.c} mb-3 sm:mb-4`}>{c.icon}</span>
                                    <div>
                                        <div className="text-3xl sm:text-4xl font-black text-slate-800 dark:text-white mb-1 tracking-tight">{c.value}</div>
                                        <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{c.label}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                        <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/10 shadow-xl overflow-hidden">
                            <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3"><Clock className="text-indigo-500" size={20} /> Recently Joined</h3>
                            <div className="space-y-3 sm:space-y-4">
                                {recent.map((u, i) => (
                                    <div key={u.id} className="flex items-center gap-3">
                                        <Avatar name={u.first_name || u.username} i={i} />
                                        <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-slate-800 dark:text-slate-300 text-sm truncate">{u.first_name} {u.last_name || u.username}</div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{u.email}</div>
                                        </div>
                                        <span className={`text-[9px] sm:text-[10px] px-2 sm:px-2.5 py-1 rounded-full font-bold tracking-widest uppercase border ${roleColors[u.role] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>{u.role}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/10 shadow-xl overflow-hidden">
                            <h3 className="font-bold text-slate-800 dark:text-white text-base sm:text-lg mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3"><Zap className="text-amber-500" size={20} /> Quick Actions</h3>
                            <div className="space-y-3">
                                {[
                                    ['/admin/users', <Users size={20} />, 'Manage All Users', 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300 border-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'],
                                    ['/admin/students', <UserCircle2 size={20} />, 'Student Profiles', 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300 border-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-500/20'],
                                    ['/admin/announcements', <Book size={20} />, 'Post Announcement', 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300 border-purple-500/20 hover:bg-purple-100 dark:hover:bg-purple-500/20'],
                                    ['/admin/events', <Calendar size={20} />, 'Manage Events', 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border-emerald-500/20 hover:bg-emerald-100 dark:hover:bg-emerald-500/20'],
                                    ['/admin/reports', <TrendingUp size={20} />, 'System Reports', 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20'],
                                    ['/admin/behavior', <AlertTriangle size={20} />, 'Behavior Notes', 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/20'],
                                ].map(([to, icon, label, cls]) => (
                                    <Link key={to} to={to} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300 ${cls}`}>
                                        <span className="opacity-80 object-contain">{icon}</span>
                                        <span className="font-bold text-sm tracking-wide">{label}</span>
                                        <span className="ml-auto opacity-50 text-sm">→</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default AdminOverview;
