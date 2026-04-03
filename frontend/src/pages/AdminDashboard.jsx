import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import api from '../api';
import { useLanguage } from '../i18n';
import { Home, Users, Building2, BookOpen, Megaphone, Calendar, TrendingUp, LogOut, Menu, X, ShieldCheck, Settings } from 'lucide-react';

// Subcomponents
import AdminOverview from './admin/AdminOverview';
import ManageUsers from './admin/ManageUsers';
import AdminClassrooms from './admin/AdminClassrooms';
import AdminSubjects from './admin/AdminSubjects';
import AdminExams from './admin/AdminExams';
import AdminTimetable from './admin/AdminTimetable';

import ManageAnnouncements from './admin/ManageAnnouncements';
import AdminEvents from './admin/AdminEvents';
import SystemReports from './admin/SystemReports';

import UserProfile from './shared/UserProfile';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState({ first_name: '', last_name: '', username: 'Admin' });
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => { api.get('/users/profile/').then(r => setProfile(r.data)).catch(console.error); }, []);

    const { t } = useLanguage();

    const nav = [
        { to: '/admin', label: t('overview'), icon: <Home size={20} />, end: true },
        { to: '/admin/users', label: t('users') || 'Users', icon: <Users size={20} /> },
        { to: '/admin/classrooms', label: t('classrooms'), icon: <Building2 size={20} /> },
        { to: '/admin/subjects', label: t('subjects'), icon: <BookOpen size={20} /> },
        { to: '/admin/exams', label: t('exams') || 'Exams', icon: <Calendar size={20} /> },
        { to: '/admin/timetable', label: t('timetable') || 'Timetable', icon: <Home size={20} /> },

        { to: '/admin/announcements', label: t('announcements'), icon: <Megaphone size={20} /> },
        { to: '/admin/events', label: t('events'), icon: <Calendar size={20} /> },
        { to: '/admin/reports', label: t('reports'), icon: <TrendingUp size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans selection:bg-indigo-500/30">
            {/* Background Effects */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] max-w-3xl max-h-3xl bg-indigo-600/10 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] max-w-3xl max-h-3xl bg-fuchsia-600/10 rounded-full mix-blend-screen filter blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]"></div>
            </div>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900/50 backdrop-blur-xl border-r border-slate-200 dark:border-white/5 text-slate-600 dark:text-slate-300 flex flex-col z-40 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 lg:p-8 border-b border-slate-200 dark:border-white/5 relative overflow-hidden flex justify-between items-center">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 lg:w-12 lg:h-12 bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-[1px] rounded-xl shadow-lg shadow-indigo-500/20">
                            <div className="w-full h-full bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-center text-indigo-500 dark:text-indigo-300"><ShieldCheck size={20} className="lg:w-6 lg:h-6" /></div>
                        </div>
                        <div>
                            <div className="text-[9px] lg:text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest mb-0.5">{t('system_admin') || 'System Admin'}</div>
                            <div className="font-extrabold text-slate-800 dark:text-white truncate text-xs lg:text-sm max-w-[120px]">{profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}</div>
                        </div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                {/* System Management section label */}
                <div className="px-5 pt-5 pb-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1.5"><Settings size={11} /> {t('system_management') || 'System Management'}</span>
                </div>

                <nav className="flex-1 px-3 pb-3 space-y-0.5 overflow-y-auto">
                    {nav.map(item => (
                        <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) => `flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 border border-transparent dark:border-white/10' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white'}`}>
                            <span className="flex items-center justify-center opacity-90">{item.icon}</span>{item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="p-6 border-t border-slate-200 dark:border-white/5 relative z-20">
                    <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="w-full flex justify-center items-center gap-2 py-3.5 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/20 border border-red-200 dark:border-red-500/20 hover:border-red-500 transition-all text-sm font-bold">
                        <LogOut size={16} /> <span>Log Out</span>
                    </button>
                </div>
            </aside>
            <div className="flex-1 flex flex-col overflow-hidden relative z-10 w-full">
                <header className="bg-white dark:bg-slate-900/50 backdrop-blur-xl h-16 lg:h-20 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 lg:px-10 shadow-sm flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="p-2 lg:hidden text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
                            <Menu size={24} />
                        </button>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-sm lg:text-lg flex items-center gap-2 truncate max-w-[150px] lg:max-w-none">
                            Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-fuchsia-600 dark:from-indigo-300 dark:to-fuchsia-300 truncate">{profile.first_name || 'Administrator'}</span> 👋
                        </span>
                    </div>
                    <span className="text-xs lg:text-sm font-medium text-slate-600 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/50 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full border border-slate-200 dark:border-white/5 hidden sm:inline-block">
                        {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                </header>
                <div className="flex-1 overflow-auto">
                    <Routes>
                        <Route path="/profile" element={<UserProfile />} />
                        <Route path="/" element={<AdminOverview />} />
                        <Route path="/users" element={<ManageUsers />} />
                        <Route path="/announcements" element={<ManageAnnouncements />} />
                        <Route path="/events" element={<AdminEvents />} />
                        <Route path="/reports" element={<SystemReports />} />
                        <Route path="/classrooms" element={<AdminClassrooms />} />
                        <Route path="/subjects" element={<AdminSubjects />} />
                        <Route path="/exams" element={<AdminExams />} />
                        <Route path="/timetable" element={<AdminTimetable />} />

                    </Routes>
                </div>
            </div>
        </div>
    );
}
