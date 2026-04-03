import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    GraduationCap, BookOpen, Users, BarChart, ArrowRight, Laptop,
    Sparkles, CheckCircle2, ChevronRight, LayoutDashboard, Database,
    Activity, ShieldCheck, Mail, Calendar
} from 'lucide-react';

export default function Home() {
    const { user } = useAuth();
    const [statsData, setStatsData] = useState({ students: 0, teachers: 0, classrooms: 0 });
    const [hoveredIdx, setHoveredIdx] = useState(null);

    useEffect(() => {
        api.get('/school/stats/')
            .then(res => setStatsData(res.data))
            .catch(err => console.error("Failed to fetch school stats:", err));
    }, []);

    const features = [
        {
            icon: <GraduationCap className="w-6 h-6 text-indigo-400" />,
            bg: "bg-indigo-500/10",
            border: "group-hover:border-indigo-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(99,102,241,0.3)]",
            title: "Student & Enrollment",
            desc: "Register new students, assign classrooms, manage enrollment by grade level and semester — all from the registrar dashboard."
        },
        {
            icon: <CheckCircle2 className="w-6 h-6 text-emerald-400" />,
            bg: "bg-emerald-500/10",
            border: "group-hover:border-emerald-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.3)]",
            title: "Attendance Tracking",
            desc: "Teachers mark daily attendance per class. Principals and parents can view attendance records and track patterns over time."
        },
        {
            icon: <BarChart className="w-6 h-6 text-blue-400" />,
            bg: "bg-blue-500/10",
            border: "group-hover:border-blue-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)]",
            title: "Grades & Exams",
            desc: "Record student grades, schedule exams, and manage subject plans. Students and parents can view results directly from their dashboard."
        },
        {
            icon: <BookOpen className="w-6 h-6 text-purple-400" />,
            bg: "bg-purple-500/10",
            border: "group-hover:border-purple-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.3)]",
            title: "Library Management",
            desc: "Librarians manage the book catalog, issue loans to students, and track returns — all with a dedicated library dashboard."
        },
        {
            icon: <Mail className="w-6 h-6 text-pink-400" />,
            bg: "bg-pink-500/10",
            border: "group-hover:border-pink-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(236,72,153,0.3)]",
            title: "Announcements & Events",
            desc: "Post school-wide announcements and manage events. Notifications keep students, teachers, and parents informed."
        },
        {
            icon: <LayoutDashboard className="w-6 h-6 text-amber-400" />,
            bg: "bg-amber-500/10",
            border: "group-hover:border-amber-500/30",
            glow: "group-hover:shadow-[0_0_30px_-5px_rgba(245,158,11,0.3)]",
            title: "RoleDashboards",
            desc: "Dedicated dashboards for admins, principals, registrars, teachers, librarians, students, parents, and department heads."
        }
    ];

    const stats = [
        {
            number: statsData.students !== undefined ? statsData.students.toLocaleString() : 'Loading...',
            label: "Students",
            icon: <Users className="w-5 h-5" />
        },
        {
            number: statsData.teachers !== undefined ? statsData.teachers.toLocaleString() : 'Loading...',
            label: "Staff",
            icon: <ShieldCheck className="w-5 h-5" />
        },
        {
            number: statsData.classrooms !== undefined ? statsData.classrooms.toLocaleString() : 'Loading...',
            label: "Classes",
            icon: <Database className="w-5 h-5" />
        },
        {
            number: "100%",
            label: "Digital",
            icon: <Activity className="w-5 h-5" />
        },
    ];

    return (
        <div className="min-h-screen bg-black text-slate-200 selection:bg-indigo-500/30 font-sans relative overflow-x-hidden flex flex-col">

            {/* ─── Ultra-Premium Background Effects ─── */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
                {/* Refined SVG Grid - High contrast minimal */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,#000_70%,transparent_110%)]"></div>

                {/* Dynamic Glowing Orbs - Softer, more ethereal */}
                <div className="absolute top-[-10%] right-1/4 w-[800px] h-[800px] bg-indigo-600/15 rounded-full mix-blend-screen filter blur-[150px] animate-blob"></div>
                <div className="absolute top-[30%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full mix-blend-screen filter blur-[150px] animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-[-20%] left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-purple-600/10 rounded-full mix-blend-screen filter blur-[180px] animate-blob animation-delay-4000"></div>
            </div>

            {/* ─── Navigation/Header Space ─── */}
            <div className="absolute top-0 w-full p-8 z-50 flex justify-between items-center max-w-7xl mx-auto left-0 right-0">
                <div className="flex items-center gap-3">
                    <div className="bg-white/5 border border-white/10 p-2.5 rounded-xl backdrop-blur-md">
                        <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-medium tracking-tight text-white">
                        Tana Hayk<span className="text-indigo-400 font-bold">.</span>
                    </span>
                </div>
                {user ? (
                    <Link
                        to={`/${user.role.toLowerCase().replace('_', '-')}`}
                        className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
                    >
                        Go to Dashboard
                    </Link>
                ) : (
                    <Link
                        to="/login"
                        className="text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1 group"
                    >
                        Sign In <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                )}
            </div>

            {/* ─── Hero Section ─── */}
            <main className="relative z-10 flex flex-col items-center justify-center pt-40 pb-20 px-6 sm:px-8">

                <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl mb-10 text-xs font-medium text-slate-300 tracking-wide">
                        <span className="relative flex h-2 w-2 mr-1">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        System Online • Version 1.0
                    </div>
                </div>

                <h1 className="text-6xl sm:text-7xl md:text-[5.5rem] font-bold text-center mb-8 tracking-tighter leading-[1.05] max-w-5xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <span className="text-white">
                        The Operating System for
                    </span>
                    <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-indigo-400 animate-gradient pb-2">
                        Tana Hayk School
                    </span>
                </h1>

                <p className="text-xl text-slate-400 text-center max-w-2xl mb-12 animate-fade-in-up font-normal leading-relaxed tracking-tight" style={{ animationDelay: '0.3s' }}>
                    A unified, lightning-fast platform engineered to manage students, grades, attendance, and faculty with absolute precision.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-in-up w-full sm:w-auto z-20" style={{ animationDelay: '0.4s' }}>
                    {user ? (
                        <Link
                            to={`/${user.role.toLowerCase().replace('_', '-')}`}
                            className="group relative inline-flex items-center justify-center gap-3 px-8 py-3.5 bg-white text-black rounded-full font-medium text-sm hover:scale-105 transition-all duration-300 w-full sm:w-auto overflow-hidden"
                        >
                            <LayoutDashboard className="w-4 h-4" />
                            Resume Work
                        </Link>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-black rounded-full font-medium text-sm hover:scale-105 transition-all duration-300 w-full sm:w-auto overflow-hidden shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-15px_rgba(255,255,255,0.5)]"
                            >
                                Access Portal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <a href="#features" className="group relative inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white/5 border border-white/10 text-white backdrop-blur-md rounded-full font-medium text-sm hover:bg-white/10 transition-all duration-300 w-full sm:w-auto">
                                Explore Features
                            </a>
                        </>
                    )}
                </div>

                {/* Dashboard Previews or Sleek Stats Bento */}
                <div className="mt-32 w-full max-w-5xl mx-auto px-4 z-10 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="relative group overflow-hidden rounded-2xl bg-[#0a0a0a] border border-white/5 p-6 transition-all hover:border-white/10">
                                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative flex flex-col justify-between h-full">
                                    <div className="text-slate-600 mb-6 group-hover:text-indigo-400 transition-colors">
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <div className="text-3xl font-medium text-white tracking-tight mb-1">{stat.number}</div>
                                        <div className="text-xs font-medium text-slate-500 tracking-wider uppercase">{stat.label}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </main>

            {/* ─── Real Features Section (Minimalist Grid) ─── */}
            <section id="features" className="relative py-32 px-6 max-w-7xl mx-auto w-full z-10">

                <div className="flex flex-col items-center text-center mb-20 animate-fade-in-up">
                    <h2 className="text-4xl md:text-[3rem] font-bold mb-6 tracking-tighter text-white">
                        Everything you need. <br className="hidden sm:block text-slate-500" />Nothing you don't.
                    </h2>
                    <p className="text-lg text-slate-400 max-w-2xl font-normal tracking-tight">
                        Real tools built for administrators, teachers, and students to operate the school efficiently day-to-day.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {features.map((feature, idx) => (
                        <div
                            key={idx}
                            className={`group relative rounded-2xl p-8 bg-[#0a0a0a] border border-white/5 transition-all duration-300 ${feature.border} overflow-hidden`}
                            style={{ animationDelay: `${0.2 + (idx * 0.1)}s` }}
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                        >
                            {/* Subtle minimal hover glow */}
                            <div className={`absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full ${feature.bg} blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none`}></div>

                            <div className="relative z-10">
                                <div className={`w-12 h-12 rounded-xl bg-black border border-white/10 flex items-center justify-center mb-6`}>
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-medium mb-3 text-white tracking-tight">{feature.title}</h3>
                                <p className="text-slate-400 leading-relaxed font-normal text-sm tracking-tight text-balance">
                                    {feature.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ─── Immersive Final CTA ─── */}
            <section className="relative py-32 z-10 overflow-hidden bg-black text-slate-200">
                <div className="max-w-5xl mx-auto px-6 relative">
                    <div className="relative rounded-[2rem] border border-white/5 bg-[#0a0a0a] p-16 text-center overflow-hidden">

                        {/* Background light rays */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
                        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-500/10 rounded-[100%] blur-[80px] pointer-events-none"></div>

                        <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tighter text-white">
                            Ready to modernize?
                        </h2>
                        <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto font-normal tracking-tight">
                            Join the Tana Hayk educational community. Connect with the registrar for access credentials.
                        </p>

                        {!user ? (
                            <Link to="/login" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black rounded-full font-medium text-sm hover:scale-105 transition-transform duration-300 shadow-[0_0_30px_-5px_rgba(255,255,255,0.2)]">
                                Sign In to Platform <ArrowRight className="w-4 h-4" />
                            </Link>
                        ) : (
                            <Link to={`/${user.role.toLowerCase().replace('_', '-')}`} className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black rounded-full font-medium text-sm hover:scale-105 transition-transform duration-300 shadow-[0_0_30px_-5px_rgba(255,255,255,0.2)]">
                                Return to Dashboard <LayoutDashboard className="w-4 h-4" />
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* ─── Ultra-Minimal Premium Footer ─── */}
            <footer className="relative z-10 w-full border-t border-white/10 bg-[#030712]/80 backdrop-blur-xl pt-16 pb-8 text-slate-200">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-3">
                            <GraduationCap className="w-6 h-6 text-slate-500" />
                            <span className="text-lg font-bold tracking-tight text-slate-300">Tana Hayk</span>
                        </div>
                        <div className="flex gap-8 text-sm text-slate-500 font-medium">
                            <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> All systems normal</span>
                            <span>Version 1.0</span>
                        </div>
                    </div>
                    <div className="w-full h-px bg-white/5 my-8"></div>
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-600">
                        <p>© {new Date().getFullYear()} Tana Hayk Secondary. All mathematical precision reserved.</p>
                        <p className="flex items-center gap-1">
                            Engineered by <span className="text-indigo-400/80">our expert team</span>
                        </p>
                    </div>
                </div>
            </footer>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
            `}} />
        </div>
    );
}
