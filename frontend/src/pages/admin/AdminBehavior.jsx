import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Star, AlertTriangle, RefreshCw } from 'lucide-react';

function AdminBehavior() {
    const { data: notes = [], isLoading: loading, refetch } = useFetchData(['behavior'], '/academics/behavior/');
    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 sm:gap-4 mb-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">All Behavior Notes</h2>
                <button onClick={() => refetch()} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-8 sm:mb-10">System-wide view of all behavior reports filed by teachers.</p>
            {loading ? <Spinner /> : notes.length === 0
                ? <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-10 sm:p-16 text-center max-w-2xl mx-auto shadow-2xl">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-emerald-50 dark:bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-200 dark:border-emerald-500/20 shadow-lg shadow-emerald-500/10 dark:shadow-emerald-500/10">
                        <Star className="text-emerald-500 w-10 h-10 sm:w-12 sm:h-12 filter drop-shadow-md" />
                    </div>
                    <p className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-300 dark:to-teal-300 tracking-tight mb-2">All Clear!</p>
                    <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium">No behavior incidents are currently on record across the entire platform.</p>
                </div>
                : <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    {notes.map(n => (
                        <div key={n.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-5 sm:p-8 border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden relative group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 dark:bg-amber-500/10 rounded-full blur-2xl block group-hover:bg-amber-100 dark:group-hover:bg-amber-500/20 transition-all duration-500"></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-200 dark:border-amber-500/20 shadow-lg shadow-amber-500/10">
                                            <AlertTriangle className="text-amber-500 w-6 h-6" />
                                        </div>
                                        <div>
                                            <span className="font-bold text-slate-800 dark:text-white text-base block tracking-wide">{n.teacher_name || 'Teacher'}</span>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] bg-amber-50 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-300 px-2 py-0.5 rounded-md font-bold uppercase tracking-widest">Behavior Note</span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-3 py-1.5 rounded-full shadow-sm">{new Date(n.date_recorded).toLocaleDateString()}</span>
                                </div>
                                <div className="bg-slate-50 dark:bg-black/20 rounded-2xl p-5 border border-slate-100 dark:border-white/5 shadow-inner">
                                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium">"{n.description}"</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
}

export default AdminBehavior;
