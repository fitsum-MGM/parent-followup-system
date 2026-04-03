import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/TeacherHelpers';

function TeacherAnnouncements() {
    const { data: list = [], isLoading: loading } = useFetchData(['announcements'], '/communication/announcements/');

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-fuchsia-200 tracking-tight mb-8">School Announcements</h2>
            {loading ? <Spinner /> : list.length === 0 ? <Empty icon="📢" msg="No announcements." />
                : <div className="space-y-6">
                    {list.map((a, i) => (
                        <div key={a.id} className="bg-slate-900/60 backdrop-blur-md rounded-3xl p-8 border border-white/10 shadow-xl hover:shadow-2xl hover:border-purple-500/30 transition-all duration-300 relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <h3 className="font-bold text-white text-xl">{a.title}</h3>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/10">{new Date(a.created_at).toLocaleDateString()}</span>
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed mb-6 font-medium relative z-10">{a.content}</p>
                            <span className="inline-block text-[10px] bg-purple-500/20 border border-purple-500/30 text-purple-300 px-3 py-1.5 rounded-full font-bold uppercase tracking-widest relative z-10">{a.target_audience}</span>
                        </div>
                    ))}
                </div>}
        </div>
    );
}

export default TeacherAnnouncements;
