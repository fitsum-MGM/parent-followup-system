import React, { useState } from 'react';
import { useNavigate, Routes, Route } from 'react-router-dom';
import api from '../api';
import { useFetchData } from '../hooks/useApi';
import { useLanguage } from '../i18n';
import { Home, Users, ClipboardList, BookOpen, Megaphone, LogOut, Menu, X } from 'lucide-react';

// Subcomponents
import DeptOverview from './depthead/DeptOverview';
import DeptTeachers from './depthead/DeptTeachers';
import DeptGrades from './depthead/DeptGrades';
import DeptSubjects from './depthead/DeptSubjects';
import DeptAnnouncements from './depthead/DeptAnnouncements';

import UserProfile from './shared/UserProfile';

export default function DeptHeadDashboard() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [view, setView] = useState('overview');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');
    const dept = profile.department || 'Department';

    const views = {
        overview: <DeptOverview />,
        teachers: <DeptTeachers />,
        grades: <DeptGrades />,
        subjects: <DeptSubjects />,
        announcements: <DeptAnnouncements />
    };

    const nav = [
        { key: 'overview', label: t('overview') || 'Overview', icon: <Home size={20} /> },
        { key: 'teachers', label: t('teachers') || 'Teachers', icon: <Users size={20} /> },
        { key: 'grades', label: t('grades') || 'Grades', icon: <ClipboardList size={20} /> },
        { key: 'subjects', label: t('subjects') || 'Subjects', icon: <BookOpen size={20} /> },
        { key: 'announcements', label: t('announcements') || 'Announcements', icon: <Megaphone size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 overflow-hidden relative">

            {/* Background Ambience */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-teal-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none"></div>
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
                    <div className="absolute inset-0 bg-gradient-to-br from-teal-50 dark:from-teal-500/10 to-transparent"></div>
                    <div className="relative z-10 flex-1">
                        <div className="text-[10px] text-teal-600 dark:text-teal-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span> Dept. Head Portal</div>
                        <div className="text-xl font-bold text-slate-800 dark:text-white truncate flex items-center gap-3">
                            {profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username || 'Dept. Head'}
                        </div>
                        <p className="text-teal-600 dark:text-teal-400 text-xs font-bold uppercase tracking-widest mt-2">{dept}</p>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="lg:hidden relative z-10 p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
                    {nav.map(item => {
                        const isActive = view === item.key;
                        return (
                            <button key={item.key} onClick={() => { setView(item.key); setSidebarOpen(false); navigate('/department-head'); }}
                                className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-sm transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-200 dark:shadow-teal-500/25' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-800 dark:hover:text-white'}`}>
                                <span className="flex items-center justify-center opacity-90">{item.icon}</span>{item.label}
                            </button>
                        );
                    })}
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
                            Welcome, {profile.first_name || 'Dept. Head'} 👋
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/20 px-3 py-1.5 lg:px-4 lg:py-2 rounded-full shadow-inner hidden sm:inline-block">
                            {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto w-full max-w-7xl mx-auto custom-scrollbar p-8">
                    <Routes>
                        <Route path="/profile" element={<UserProfile />} />
                        <Route path="*" element={views[view]} />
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
