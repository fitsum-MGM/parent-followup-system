import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/ParentHelpers';

function ChildGrades({ selectedChild }) {
    const q = selectedChild !== 'ALL' ? `?student_id=${selectedChild}` : '';
    const { data: grades = [], isLoading: loading } = useFetchData(['grades', selectedChild], `/academics/grades/${q}`);

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-white to-teal-200 tracking-tight mb-8">Academic Grades</h2>

            {loading ? <Spinner /> : (
                <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead><tr className="bg-white/5 border-b border-white/5">
                                {['Subject', 'Score', 'Letter Grade', 'Date'].map(h => <th key={h} className="p-6 text-[11px] font-bold text-slate-400 uppercase tracking-widest">{h}</th>)}
                            </tr></thead>
                            <tbody className="divide-y divide-white/5">
                                {grades.length === 0 ? <tr><td colSpan={4}><Empty msg="No grades found." /></td></tr>
                                    : grades.map(g => (
                                        <tr key={g.id} className="hover:bg-white/5 transition-colors duration-200">
                                            <td className="p-6 font-bold text-white tracking-wide">{g.subject}</td>
                                            <td className="p-6 font-bold text-teal-300">{parseFloat(g.score).toFixed(1)}%</td>
                                            <td className="p-6"><span className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${sc(parseFloat(g.score))}`}>{parseFloat(g.score) >= 90 ? 'A' : parseFloat(g.score) >= 75 ? 'B' : parseFloat(g.score) >= 60 ? 'C' : 'F'}</span></td>
                                            <td className="p-6 text-sm font-medium text-slate-400">{new Date(g.date_recorded).toLocaleDateString()}</td>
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

export default ChildGrades;
