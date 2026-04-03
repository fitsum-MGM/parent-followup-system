import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/StudentHelpers';

function StudentOverview() {
    const { data: att = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: events = [], isLoading: loadingE } = useFetchData(['events'], '/communication/events/');
    const loading = loadingA || loadingG || loadingE;

    const attRate = att.length ? Math.round(att.filter(x => x.status === 'PRESENT').length / att.length * 100) + '%' : '—';
    const totalAbsences = att.filter(x => x.status === 'ABSENT').length;
    const avgGrade = grades.length ? (grades.reduce((s, x) => s + parseFloat(x.score), 0) / grades.length).toFixed(1) + '%' : '—';

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 via-white to-purple-200 tracking-tight mb-2">Student Dashboard</h1>
            <p className="text-slate-400 font-medium mb-10 text-sm tracking-wide">Track your academics and school events 🎓</p>

            {loading ? <Spinner /> : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {[
                        ['Attendance Rate', attRate, 'from-emerald-600/20 to-teal-600/20 text-emerald-300 border-emerald-500/30'],
                        ['Total Absences', totalAbsences, 'from-rose-600/20 to-red-600/20 text-rose-300 border-rose-500/30'],
                        ['Average Grade', avgGrade, 'from-fuchsia-600/20 to-pink-600/20 text-fuchsia-300 border-fuchsia-500/30'],
                        ['Total Grades', grades.length, 'from-purple-600/20 to-indigo-600/20 text-purple-300 border-purple-500/30'],
                    ].map(([l, v, cls]) => (
                        <div key={l} className={`bg-gradient-to-br ${cls} backdrop-blur-md border rounded-3xl p-6 shadow-xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-300`}>
                            <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight drop-shadow-md mb-2 relative z-10">{v}</div>
                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-80 relative z-10">{l}</div>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="flex justify-between items-center mb-6 relative z-10">
                        <h3 className="font-bold text-white text-lg flex items-center gap-3"><span className="text-2xl">📅</span> Recent Attendance</h3>
                    </div>
                    {att.length === 0 ? <p className="text-slate-500 text-sm font-medium">No records found.</p> :
                        <div className="space-y-3 relative z-10">
                            {att.slice(0, 5).map(a => (
                                <div key={a.id} className="flex justify-between items-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                    <span className="text-sm font-bold text-slate-300">{a.date}</span>
                                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase border ${attBadge[a.status] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>{a.status}</span>
                                </div>
                            ))}
                        </div>}
                </div>

                <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="flex justify-between items-center mb-6 relative z-10">
                        <h3 className="font-bold text-white text-lg flex items-center gap-3"><span className="text-2xl">📆</span> Upcoming Events</h3>
                    </div>
                    {events.length === 0 ? <p className="text-slate-500 text-sm font-medium">No events scheduled.</p> :
                        <div className="space-y-4 relative z-10">
                            {events.slice(0, 4).map(e => (
                                <div key={e.id} className="p-4 rounded-2xl bg-white/5 border-l-4 border-fuchsia-500 hover:bg-white/10 transition-colors shadow-sm">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-white text-sm tracking-wide">{e.title}</span>
                                        <span className="text-[10px] text-fuchsia-300 font-bold uppercase tracking-widest bg-fuchsia-500/20 border border-fuchsia-500/30 px-2 py-1 rounded-full">{e.date}</span>
                                    </div>
                                    {e.location && <p className="text-xs text-slate-400 font-medium">📍 {e.location}</p>}
                                </div>
                            ))}
                        </div>}
                </div>
            </div>
        </div>
    );
}

export default StudentOverview;
