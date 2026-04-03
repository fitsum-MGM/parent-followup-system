import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/StudentHelpers';

function MyAttendance() {
    const { data: history = [], isLoading: loading } = useFetchData(['attendance'], '/academics/attendance/');
    const rate = history.length ? Math.round(history.filter(x => x.status === 'PRESENT').length / history.length * 100) : 0;

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-white to-purple-200 tracking-tight mb-2">My Attendance</h2>
            <p className="text-slate-400 font-medium tracking-wide mb-8">Your attendance records across all classes. Rate: <span className="text-emerald-400 font-bold">{rate}%</span></p>

            {loading ? <Spinner /> : (
                <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead><tr className="bg-white/5 border-b border-white/5">
                                {['Date', 'Status'].map(h => <th key={h} className="p-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>)}
                            </tr></thead>
                            <tbody className="divide-y divide-white/5">
                                {history.length === 0 ? <tr><td colSpan={2}><Empty msg="No attendance records found." /></td></tr>
                                    : history.map(rec => (
                                        <tr key={rec.id} className="hover:bg-white/5 transition-colors duration-200">
                                            <td className="p-6 font-bold text-white tracking-wide">{rec.date}</td>
                                            <td className="p-6"><span className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase border ${attBadge[rec.status] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>{rec.status}</span></td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyAttendance;
