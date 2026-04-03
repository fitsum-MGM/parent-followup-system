import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import api from '../api';
import { useFetchData } from '../hooks/useApi';
import { useLanguage } from '../i18n';
import { Home, CalendarCheck, ClipboardList, Clock, FileEdit, AlertTriangle, ShieldAlert, BookOpen, MessageSquare, Megaphone, Calendar, LogOut, Menu, X } from 'lucide-react';

// Subcomponents
import ParentOverview from './parent/ParentOverview';
import ChildAttendance from './parent/ChildAttendance';
import ChildGrades from './parent/ChildGrades';
import ChildBehavior from './parent/ChildBehavior';
import ParentMessages from './parent/ParentMessages';
import SchoolAnnouncements from './parent/SchoolAnnouncements';
import SchoolEvents from './parent/SchoolEvents';
import ChildTimetable from './parent/ChildTimetable';
import ChildExams from './parent/ChildExams';
import ChildDisciplinary from './parent/ChildDisciplinary';
import ChildLibrary from './parent/ChildLibrary';

import UserProfile from './shared/UserProfile';

// ── Shell ──────────────────────────────────────────────────
export default function ParentDashboard() {
    const navigate = useNavigate();
    const { data: profile = { first_name: '', last_name: '', username: 'Parent' } } = useFetchData(['profile'], '/users/profile/');
    const { data: children = [] } = useFetchData(['my-children'], '/students/');

    // Manage which child is currently selected for the dashboard views
    const [selectedChild, setSelectedChild] = useState('ALL');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { t } = useLanguage();

    const nav = [
        { to: '/parent', label: t('overview'), icon: <Home size={20} />, end: true },
        { to: '/parent/attendance', label: t('attendance'), icon: <CalendarCheck size={20} /> },
        { to: '/parent/grades', label: t('grades'), icon: <ClipboardList size={20} /> },
        { to: '/parent/timetable', label: t('timetable'), icon: <Clock size={20} /> },
        { to: '/parent/exams', label: t('exams'), icon: <FileEdit size={20} /> },
        { to: '/parent/behavior', label: t('behavior_notes'), icon: <AlertTriangle size={20} /> },
        { to: '/parent/disciplinary', label: t('disciplinary'), icon: <ShieldAlert size={20} /> },
        { to: '/parent/library', label: t('library'), icon: <BookOpen size={20} /> },
        { to: '/parent/messages', label: t('messages'), icon: <MessageSquare size={20} /> },
        { to: '/parent/announcements', label: t('announcements'), icon: <Megaphone size={20} /> },
        { to: '/parent/events', label: t('events'), icon: <Calendar size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 overflow-hidden relative">

            {/* Background Ambience */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
            <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] bg-cyan-600/10 rounded-full mix-blend-screen filter blur-[100px] pointer-events-none animate-pulse"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"></div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-950/80 backdrop-blur-2xl border-r border-slate-200 dark:border-white/10 flex flex-col flex-shrink-0 z-40 shadow-xl dark:shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 lg:p-8 border-b border-slate-200 dark:border-white/5 relative overflow-hidden flex justify-between items-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 dark:from-emerald-500/10 to-transparent"></div>
                    <div className="relative z-10 flex-1">
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Parent Portal</div>
                        <div className="text-xl font-bold text-slate-800 dark:text-white truncate flex items-center gap-3">
                            {profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}
                        </div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden relative z-10 p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                    {nav.map(item => (
                        <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) => `flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-500/25' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white'}`}>
                            <span className="flex items-center justify-center opacity-90">{item.icon}</span>{item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-6 border-t border-slate-200 dark:border-white/5">
                    <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/25 transition-all text-sm font-bold uppercase tracking-widest">
                        <LogOut size={16} /> Log Out
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                <header className="bg-white dark:bg-slate-950/50 backdrop-blur-xl h-16 lg:h-20 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 lg:px-10 flex-shrink-0 z-20">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="p-2 lg:hidden text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
                            <Menu size={24} />
                        </button>
                        <span className="text-sm lg:text-lg font-bold text-slate-800 dark:text-white truncate max-w-[150px] lg:max-w-none">
                            Welcome, {profile.first_name || 'Parent'} 👋
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Child Selector Dropdown */}
                        {children.length > 0 && (
                            <select
                                value={selectedChild}
                                onChange={(e) => setSelectedChild(e.target.value)}
                                className="px-3 py-1.5 lg:px-4 lg:py-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold text-xs lg:text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none pr-8 cursor-pointer shadow-inner"
                                style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
                            >
                                <option value="ALL">All Children</option>
                                {children.map(child => (
                                    <option key={child.id} value={child.id}>
                                        {child.user_details?.first_name || 'Student'} {child.user_details?.last_name || ''}
                                    </option>
                                ))}
                            </select>
                        )}
                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full shadow-inner hidden lg:inline-block">
                            {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto w-full max-w-7xl mx-auto custom-scrollbar">
                    <Routes>
                        <Route path="/profile" element={<UserProfile />} />
                        <Route path="/" element={<ParentOverview selectedChild={selectedChild} />} />
                        <Route path="/attendance" element={<ChildAttendance selectedChild={selectedChild} />} />
                        <Route path="/grades" element={<ChildGrades selectedChild={selectedChild} />} />
                        <Route path="/behavior" element={<ChildBehavior selectedChild={selectedChild} />} />
                        <Route path="/messages" element={<ParentMessages selectedChild={selectedChild} />} />
                        <Route path="/announcements" element={<SchoolAnnouncements />} />
                        <Route path="/events" element={<SchoolEvents />} />
                        <Route path="/timetable" element={<ChildTimetable selectedChild={selectedChild} />} />
                        <Route path="/exams" element={<ChildExams selectedChild={selectedChild} />} />
                        <Route path="/disciplinary" element={<ChildDisciplinary selectedChild={selectedChild} />} />
                        <Route path="/library" element={<ChildLibrary selectedChild={selectedChild} />} />
                    </Routes>
                </main>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 8px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
            `}</style>
        </div>
    );
}

