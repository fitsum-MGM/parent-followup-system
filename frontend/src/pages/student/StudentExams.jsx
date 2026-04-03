import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/StudentHelpers';

function StudentExams() {
    const { data: exams = [], isLoading: loading } = useFetchData(['exams'], '/academics/exams/');
    const typeColor = { MIDTERM: 'bg-indigo-500/20 text-indigo-300', FINAL: 'bg-red-500/20 text-red-300', QUIZ: 'bg-amber-500/20 text-amber-300', TEST: 'bg-emerald-500/20 text-emerald-300' };
    return (
        <div className="p-4 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-white to-purple-200 tracking-tight mb-2">Exam Schedules</h2>
            {loading ? <Spinner /> : exams.length === 0 ? <Empty icon="📝" msg="No exams scheduled." /> :
                <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-xl">
                    <table className="w-full text-sm text-left">
                        <thead><tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider">
                            <th className="p-5">Subject</th><th className="p-5">Type</th><th className="p-5">Date</th><th className="p-5">Time</th><th className="p-5">Room</th>
                        </tr></thead>
                        <tbody>{exams.map(e => (
                            <tr key={e.id} className="border-b border-white/5 hover:bg-white/5 transition">
                                <td className="p-5 text-white font-bold">{e.subject_name}</td>
                                <td className="p-5"><span className={`px-3 py-1 rounded-full text-xs font-bold ${typeColor[e.exam_type] || ''}`}>{e.exam_type}</span></td>
                                <td className="p-5 text-slate-300">{e.date}</td>
                                <td className="p-5 text-slate-300">{e.start_time}</td>
                                <td className="p-5 text-slate-500">{e.room_number || '—'}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            }
        </div>
    );
}

export default StudentExams;
