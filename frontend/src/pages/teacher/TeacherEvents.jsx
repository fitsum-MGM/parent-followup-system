import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/TeacherHelpers';

function TeacherEvents() {
    const { data: events = [], isLoading: loading } = useFetchData(['events'], '/communication/events/');

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 w-full max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-fuchsia-200 tracking-tight mb-8">School Events</h2>
            {loading ? <Spinner /> : events.length === 0 ? <Empty icon="📆" msg="No events scheduled." />
                : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {events.map(ev => (
                        <div key={ev.id} className="bg-slate-900/60 backdrop-blur-md rounded-3xl p-6 border border-white/10 shadow-xl hover:shadow-2xl hover:border-emerald-500/30 transition-all duration-300 group">
                            <div className="flex justify-between items-start mb-4 pb-4 border-b border-white/5">
                                <h3 className="font-bold text-white text-lg group-hover:text-emerald-300 transition-colors">{ev.title}</h3>
                                <span className="text-[10px] font-bold tracking-widest uppercase text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full whitespace-nowrap ml-3">{ev.date}</span>
                            </div>
                            {ev.location && <p className="text-sm border border-white/5 bg-white/5 p-3 rounded-xl text-slate-300 mb-4 font-medium flex items-center gap-2"><span className="text-lg">📍</span> {ev.location}</p>}
                            {ev.description && <p className="text-sm text-slate-400 leading-relaxed font-medium">{ev.description}</p>}
                        </div>
                    ))}
                </div>}
        </div>
    );
}

export default TeacherEvents;
