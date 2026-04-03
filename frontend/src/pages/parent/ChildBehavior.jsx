import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/ParentHelpers';

function ChildBehavior({ selectedChild }) {
    const q = selectedChild !== 'ALL' ? `?student_id=${selectedChild}` : '';
    const { data: notes = [], isLoading: loading } = useFetchData(['behavior', selectedChild], `/academics/behavior/${q}`);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-teal-200 tracking-tight mb-8">Behavior Notes</h2>

            {loading ? <Spinner /> : notes.length === 0
                ? <div className="bg-slate-900/60 backdrop-blur-xl border border-emerald-500/20 rounded-3xl p-16 text-center shadow-2xl relative overflow-hidden">
                    <div className="absolute top-[20%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
                    <p className="text-6xl mb-6 relative z-10 animate-pulse">🌟</p>
                    <p className="font-extrabold text-emerald-400 text-2xl mb-2 relative z-10">Great news!</p>
                    <p className="text-emerald-300/70 font-medium relative z-10 tracking-wide">No behavior incidents on record.</p>
                </div>
                : <div className="space-y-6">
                    {notes.map(n => (
                        <div key={n.id} className="bg-slate-900/60 backdrop-blur-md rounded-3xl p-8 border border-white/10 shadow-xl hover:shadow-2xl hover:border-amber-500/30 transition-all duration-300 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-amber-400 to-orange-500"></div>
                            <div className="flex justify-between items-center mb-4 relative z-10">
                                <span className="font-bold text-white flex items-center gap-3"><span className="text-xl">⚠️</span> Teacher Note</span>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/10">{new Date(n.date_recorded).toLocaleDateString()}</span>
                            </div>
                            <p className="text-slate-300 leading-relaxed font-medium relative z-10">{n.description}</p>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
}

export default ChildBehavior;
