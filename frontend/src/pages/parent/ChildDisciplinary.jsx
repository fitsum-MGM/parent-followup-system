import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/ParentHelpers';

function ChildDisciplinary({ selectedChild }) {
    const q = selectedChild !== 'ALL' ? `?student_id=${selectedChild}` : '';
    const { data: records = [], isLoading: loading } = useFetchData(['disciplinary', selectedChild], `/academics/disciplinary/${q}`);
    const sevColors = { WARNING: 'bg-amber-500/20 text-amber-300', MINOR: 'bg-blue-500/20 text-blue-300', MAJOR: 'bg-red-500/20 text-red-300', SUSPENSION: 'bg-red-700/20 text-red-400' };
    return (
        <div className="p-4 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-teal-200 tracking-tight mb-2">Disciplinary Records</h2>
            {loading ? <Spinner /> : records.length === 0 ? <Empty icon="✅" msg="No disciplinary records — great news!" /> :
                <div className="space-y-4">{records.map(r => (
                    <div key={r.id} className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl">
                        <div className="flex justify-between items-start">
                            <div><p className="text-white font-bold">{r.student_name}</p><p className="text-slate-500 text-sm mt-1">{r.description}</p></div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${sevColors[r.severity] || ''}`}>{r.severity}</span>
                        </div>
                        {r.action_taken && <p className="text-slate-400 text-sm mt-2">Action: {r.action_taken}</p>}
                    </div>
                ))}</div>
            }
        </div>
    );
}

export default ChildDisciplinary;
