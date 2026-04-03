import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n';
import { Settings, Users, GraduationCap, Users as UsersIcon, Building2, Building, Library, FileEdit, ChevronDown, User, LogOut } from 'lucide-react';

const ROLE_NAV = {
    ADMIN: {
        base: '/admin', icon: <Settings size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'users', label: 'Users' },
            { to: 'classrooms', label: 'Classrooms' },
            { to: 'subjects', label: 'Subjects' },
            { to: 'announcements', label: 'Announcements' },
            { to: 'events', label: 'Events' },
            { to: 'reports', label: 'Reports' },
        ]
    },
    TEACHER: {
        base: '/teacher', icon: <Users size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'students', label: 'Students' },
            { to: 'attendance', label: 'Attendance' },
            { to: 'grades', label: 'Grades' },
            { to: 'behavior', label: 'Behavior' },
            { to: 'messages', label: 'Messages' },
        ]
    },
    STUDENT: {
        base: '/student', icon: <GraduationCap size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'grades', label: 'Grades' },
            { to: 'timetable', label: 'Timetable' },
            { to: 'announcements', label: 'News' },
        ]
    },
    PARENT: {
        base: '/parent', icon: <UsersIcon size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'attendance', label: 'Attendance' },
            { to: 'grades', label: 'Grades' },
            { to: 'notes', label: 'Behavior' },
            { to: 'messages', label: 'Messages' },
        ]
    },
    PRINCIPAL: {
        base: '/principal', icon: <Building2 size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'students', label: 'Students' },
            { to: 'staff', label: 'Staff' },
            { to: 'attendance', label: 'Attendance' },
            { to: 'grades', label: 'Grades' },
            { to: 'timetable', label: 'Timetable' },
            { to: 'academic-years', label: 'Acad. Years' },
            { to: 'disciplinary', label: 'Disciplinary' },
            { to: 'reports', label: 'Reports' },
        ]
    },
    DEPARTMENT_HEAD: {
        base: '/department-head', icon: <Building size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'teachers', label: 'Teachers' },
            { to: 'subjects', label: 'Subjects' },
            { to: 'grades', label: 'Grades' },
        ]
    },
    LIBRARIAN: {
        base: '/librarian', icon: <Library size={20} />, links: [
            { to: '', label: 'Overview' },
            { to: 'books', label: 'Books' },
            { to: 'loans', label: 'Loans' },
        ]
    },
    REGISTRAR: {
        base: '/registrar', icon: <FileEdit size={20} />, links: [
            { to: '', label: 'Enroll Students' },
        ]
    },
};

const ROLE_LABELS = {
    ADMIN: 'Administrator',
    TEACHER: 'Teacher',
    STUDENT: 'Student',
    PARENT: 'Parent',
    PRINCIPAL: 'Principal',
    DEPARTMENT_HEAD: 'Dept. Head',
    LIBRARIAN: 'Librarian',
    REGISTRAR: 'Registrar',
};

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { t, language, toggleLanguage } = useLanguage();
    const [profileOpen, setProfileOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (!user) return null;

    const roleNav = ROLE_NAV[user.role];
    if (!roleNav) return null;

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <nav className="sticky top-0 z-50 backdrop-blur-2xl bg-white/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between py-2 sm:py-0 sm:h-14 gap-2 sm:gap-0">

                    <div className="flex items-center justify-between w-full sm:w-auto">
                        {/* Left — Brand */}
                        <Link to={roleNav.base} className="flex items-center gap-2 shrink-0">
                            <span className="flex items-center justify-center text-indigo-600 dark:text-white opacity-90">{roleNav.icon}</span>
                            <span className="text-sm font-black text-slate-800 dark:text-white tracking-tight">Tana Hayk</span>
                        </Link>

                        {/* Right — Mobile Actions */}
                        <div className="flex sm:hidden items-center gap-2 shrink-0">
                            <button onClick={toggleLanguage} title={t('switch_lang')}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-extrabold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 transition-all">
                                <span>{language === 'en' ? '🇪🇹' : '🌍'}</span>
                            </button>
                            {/* Mobile Profile Button */}
                            <div className="relative" ref={dropdownRef}>
                                <button onClick={() => setProfileOpen(!profileOpen)}
                                    className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-black text-white transition-transform hover:scale-105">
                                    {user.username?.[0]?.toUpperCase() || '?'}
                                </button>
                                {profileOpen && (
                                    <div className="absolute right-0 top-10 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
                                        <div className="p-4 border-b border-slate-100 dark:border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-black text-white">
                                                    {user.username?.[0]?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-bold text-slate-800 dark:text-white">@{user.username}</div>
                                                    <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{ROLE_LABELS[user.role] || user.role}</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-2">
                                            <Link to={roleNav.base} onClick={() => setProfileOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                                                <User size={16} /> My Dashboard
                                            </Link>
                                            <Link to={`${roleNav.base}/profile`} onClick={() => setProfileOpen(false)}
                                                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                                                <Settings size={16} /> Profile Settings
                                            </Link>
                                            <button onClick={() => { setProfileOpen(false); handleLogout(); }}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                                                <LogOut size={16} /> Log Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Center — Nav Links */}
                    <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-1 sm:py-0 sm:mx-4 w-full sm:w-auto">
                        {roleNav.links.map(link => {
                            const fullPath = link.to ? `${roleNav.base}/${link.to}` : roleNav.base;
                            const isActive = link.to === ''
                                ? location.pathname === roleNav.base || location.pathname === roleNav.base + '/'
                                : location.pathname.startsWith(fullPath);
                            return (
                                <Link key={link.to} to={fullPath}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold tracking-wide transition-all whitespace-nowrap
                                        ${isActive
                                            ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                                        }`}>
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Right — Desktop Actions */}
                    <div className="hidden sm:flex items-center gap-2 shrink-0">
                        <button onClick={toggleLanguage} title={t('switch_lang')}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 transition-all">
                            <span className="text-sm">{language === 'en' ? '🇪🇹' : '🌍'}</span>
                            <span className="hidden sm:inline">{t('switch_lang')}</span>
                        </button>

                        {/* Desktop Profile Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 transition-all cursor-pointer">
                                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-xs font-black text-white">
                                    {user.username?.[0]?.toUpperCase() || '?'}
                                </div>
                                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">@{user.username}</span>
                                <ChevronDown size={14} className={`text-slate-400 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 top-12 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
                                    <div className="p-4 border-b border-slate-100 dark:border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-lg font-black text-white shadow-lg shadow-indigo-500/30">
                                                {user.username?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800 dark:text-white">@{user.username}</div>
                                                <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{ROLE_LABELS[user.role] || user.role}</div>
                                                {user.email && <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[160px]">{user.email}</div>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-2">
                                        <Link to={roleNav.base} onClick={() => setProfileOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                                            <User size={16} /> My Dashboard
                                        </Link>
                                        <Link to={`${roleNav.base}/profile`} onClick={() => setProfileOpen(false)}
                                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                                            <Settings size={16} /> Profile Settings
                                        </Link>
                                        <button onClick={() => { setProfileOpen(false); handleLogout(); }}
                                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                                            <LogOut size={16} /> Log Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </nav>
    );
}
