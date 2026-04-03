import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { ShieldCheck } from 'lucide-react';

function AdminDisciplinary() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => { api.get('/academics/disciplinary/').then(r => { setRecords(r.data); setLoading(false); }).catch(() => setLoading(false)); }, []);
    const sevColors = { WARNING: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-500/30', MINOR: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30', MAJOR: 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300 border-red-200 dark:border-red-500/30', SUSPENSION: 'bg-red-100 dark:bg-red-700/20 text-red-700 dark:text-red-400 border-red-300 dark:border-red-700/30' };
    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-2">Disciplinary Records</h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-6 sm:mb-8">Formal disciplinary actions across the school.</p>
            {loading ? <Spinner /> : records.length === 0 ? <Empty icon={<ShieldCheck size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No disciplinary records." /> :
                <div className="space-y-4 sm:space-y-5">
                    {records.map(r => (
                        <div key={r.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl">
                            <div className="flex justify-between items-start">
                                <div><p className="text-slate-800 dark:text-white font-bold text-lg">{r.student_name}</p><p className="text-slate-500 dark:text-slate-500 text-sm mt-1">{r.description}</p></div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${sevColors[r.severity] || ''}`}>{r.severity}</span>
                            </div>
                            {r.action_taken && <p className="text-slate-600 dark:text-slate-400 text-sm mt-3 bg-slate-50 dark:bg-black/20 rounded-xl p-3 border border-slate-200 dark:border-white/5">Action: {r.action_taken}</p>}
                            <div className="flex gap-4 mt-3 text-xs text-slate-500 dark:text-slate-500"><span>By: {r.issued_by_name}</span><span>{new Date(r.date_issued).toLocaleDateString()}</span></div>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
}

export default AdminDisciplinary;
