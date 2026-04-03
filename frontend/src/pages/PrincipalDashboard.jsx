import React, { useState } from 'react';
import { useNavigate, Routes, Route, NavLink } from 'react-router-dom';
import api from '../api';
import { useFetchData } from '../hooks/useApi';
import { useLanguage } from '../i18n';
import {
    Home, Users, CalendarCheck, ClipboardList, Megaphone, Calendar,
    ShieldAlert, LogOut, Clock, GraduationCap, BarChart3, User, Menu, X,
    BookOpen, AlertTriangle, Layers, CalendarDays, MessageSquare
} from 'lucide-react';

// Subcomponents
import PrincipalOverview from './principal/PrincipalOverview';
import PrincipalAttendance from './principal/PrincipalAttendance';
import PrincipalGrades from './principal/PrincipalGrades';
import PrincipalStaff from './principal/PrincipalStaff';
import PrincipalAnnouncements from './principal/PrincipalAnnouncements';
import PrincipalEvents from './principal/PrincipalEvents';
import PrincipalDisciplinary from './principal/PrincipalDisciplinary';
import PrincipalTimetable from './principal/PrincipalTimetable';
import PrincipalStudents from './principal/PrincipalStudents';
import PrincipalStudentDetail from './principal/PrincipalStudentDetail';
import PrincipalReports from './principal/PrincipalReports';
import PrincipalAcademicYears from './principal/PrincipalAcademicYears';
import PrincipalMessages from './principal/PrincipalMessages';

// Reuse admin pages for academic management
import AdminBehavior from './admin/AdminBehavior';
import AdminExams from './admin/AdminExams';

import UserProfile from './shared/UserProfile';

export default function PrincipalDashboard() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { data: profile = { first_name: '', last_name: '', username: 'Principal' } } = useFetchData(['profile'], '/users/profile/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const stats = {
        totalUsers: users.length,
        teachers: users.filter(x => x.role === 'TEACHER').length,
        students: users.filter(x => x.role === 'STUDENT').length,
        parents: users.filter(x => x.role === 'PARENT').length,
    };

    const navSections = [
        {
            label: 'አጠቃላይ',
            items: [
                { to: '/principal', label: t('overview') || 'Overview', icon: <Home size={20} />, end: true },
            ]
        },
        {
            label: 'ትምህርታዊ',
            items: [
                { to: '/principal/students', label: t('students') || 'Students', icon: <GraduationCap size={20} /> },
                { to: '/principal/staff', label: 'Staff', icon: <Users size={20} /> },
                { to: '/principal/attendance', label: t('attendance') || 'Attendance', icon: <CalendarCheck size={20} /> },
                { to: '/principal/grades', label: t('grades') || 'Grades', icon: <ClipboardList size={20} /> },
                { to: '/principal/timetable', label: t('timetable') || 'Timetable', icon: <Clock size={20} /> },
                { to: '/principal/exams', label: t('exams') || 'Exams', icon: <CalendarDays size={20} /> },
                { to: '/principal/academic-years', label: t('academic_years') || 'Academic Years', icon: <CalendarDays size={20} /> },
                { to: '/principal/disciplinary', label: t('disciplinary') || 'Disciplinary', icon: <ShieldAlert size={20} /> },
                { to: '/principal/behavior', label: t('behavior_notes') || 'Behavior', icon: <AlertTriangle size={20} /> },
            ]
        },
        {
            label: 'ማሳወቂያዎችና ሪፖርቶች',
            items: [
                { to: '/principal/messages', label: 'Messages', icon: <MessageSquare size={20} /> },
                { to: '/principal/announcements', label: t('announcements') || 'Announcements', icon: <Megaphone size={20} /> },
                { to: '/principal/events', label: t('events') || 'Events', icon: <Calendar size={20} /> },
                { to: '/principal/reports', label: t('reports') || 'Reports', icon: <BarChart3 size={20} /> },
            ]
        },
    ];

    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${isActive
            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200/50 dark:shadow-amber-500/20'
            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white'
        }`;

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 overflow-hidden relative">

            {/* Background Ambience */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"></div>

            {/* Mobile Overlay */}
            {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white dark:bg-slate-950/80 backdrop-blur-2xl border-r border-slate-200 dark:border-white/10 flex flex-col flex-shrink-0 shadow-xl dark:shadow-2xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                {/* Header */}
                <div className="p-5 border-b border-slate-200 dark:border-white/5 relative overflow-hidden flex items-center justify-between">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-50 dark:from-amber-500/10 to-transparent pointer-events-none"></div>
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="w-11 h-11 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                            <Layers size={20} className="text-white" />
                        </div>
                        <div>
                            <div className="text-[10px] text-amber-600 dark:text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                {t('principal_portal') || 'Principal Portal'}
                            </div>
                            <div className="text-sm font-bold text-slate-800 dark:text-white truncate max-w-[130px]">
                                {profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg">
                        <X size={18} />
                    </button>
                </div>

                {/* Nav sections */}
                <nav className="flex-1 p-3 overflow-y-auto space-y-4">
                    {navSections.map(section => (
                        <div key={section.label}>
                            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                                {section.label}
                            </div>
                            <div className="space-y-0.5">
                                {section.items.map(item => (
                                    <NavLink key={item.to} to={item.to} end={item.end}
                                        onClick={() => setSidebarOpen(false)}
                                        className={linkClass}>
                                        <span className="opacity-80">{item.icon}</span>{item.label}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}

                    {/* Profile */}
                    <div>
                        <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                            {t('overview') || 'Account'}
                        </div>
                        <NavLink to="/principal/profile" onClick={() => setSidebarOpen(false)} className={linkClass}>
                            <User size={20} className="opacity-80" /> My Profile
                        </NavLink>
                    </div>
                </nav>

                <div className="p-4 border-t border-slate-200 dark:border-white/5">
                    <button onClick={() => { localStorage.clear(); navigate('/login'); }}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white hover:shadow-lg hover:shadow-red-500/25 transition-all text-sm font-bold uppercase tracking-widest">
                        <LogOut size={16} /> Log Out
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                <header className="bg-white dark:bg-slate-950/50 backdrop-blur-xl h-16 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 sm:px-8 flex-shrink-0 z-20">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-slate-100 dark:bg-white/10 rounded-lg text-slate-600 dark:text-slate-300">
                            <Menu size={20} />
                        </button>
                        <span className="text-base sm:text-lg font-bold text-slate-800 dark:text-white">
                            {t('welcome')}, {profile.first_name || 'Principal'} 👋
                        </span>
                    </div>
                    <span className="hidden sm:flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-4 py-2 rounded-full">
                        {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto w-full max-w-7xl mx-auto">
                    <Routes>
                        <Route path="/profile" element={<UserProfile />} />
                        <Route path="/" element={<PrincipalOverview stats={stats} />} />
                        <Route path="/staff" element={<PrincipalStaff users={users} />} />
                        <Route path="/students" element={<PrincipalStudents />} />
                        <Route path="/students/:id" element={<PrincipalStudentDetail />} />
                        <Route path="/attendance" element={<PrincipalAttendance />} />
                        <Route path="/grades" element={<PrincipalGrades />} />
                        <Route path="/timetable" element={<PrincipalTimetable />} />
                        <Route path="/exams" element={<AdminExams />} />
                        <Route path="/disciplinary" element={<PrincipalDisciplinary />} />
                        <Route path="/behavior" element={<AdminBehavior />} />
                        <Route path="/announcements" element={<PrincipalAnnouncements />} />
                        <Route path="/events" element={<PrincipalEvents />} />
                        <Route path="/reports" element={<PrincipalReports />} />
                        <Route path="/academic-years" element={<PrincipalAcademicYears />} />
                        <Route path="/messages" element={<PrincipalMessages />} />
                    </Routes>
                </main>
            </div>
        </div>
    );
}
