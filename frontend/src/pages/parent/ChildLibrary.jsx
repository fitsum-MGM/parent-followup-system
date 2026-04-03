import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/ParentHelpers';

function ChildLibrary({ selectedChild }) {
    const q = selectedChild !== 'ALL' ? `?student_id=${selectedChild}` : '';
    const { data: loans = [], isLoading: loading } = useFetchData(['loans', selectedChild], `/library/loans/${q}`);
    const badge = { BORROWED: 'bg-amber-500/20 text-amber-300', RETURNED: 'bg-emerald-500/20 text-emerald-300', OVERDUE: 'bg-red-500/20 text-red-300' };
    return (
        <div className="p-4 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-teal-200 tracking-tight mb-2">Child’s Library Loans</h2>
            {loading ? <Spinner /> : loans.length === 0 ? <Empty icon="📚" msg="No library loans." /> :
                <div className="space-y-3">{loans.map(l => (
                    <div key={l.id} className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex justify-between items-center">
                        <div><p className="text-white font-bold">{l.book_title}</p><p className="text-slate-500 text-xs">Due: {l.due_date}</p></div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge[l.status] || ''}`}>{l.status}</span>
                    </div>
                ))}</div>
            }
        </div>
    );
}

export default ChildLibrary;
