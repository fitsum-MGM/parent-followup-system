import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/TeacherHelpers';

function TeacherTimetable() {
    const { data: entries = [], isLoading: loading } = useFetchData(['timetable'], '/academics/timetable/');
    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const grouped = days.map(d => ({ day: d, slots: entries.filter(e => e.day === d).sort((a, b) => a.start_time.localeCompare(b.start_time)) }));
    return (
        <div className="p-4 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-fuchsia-200 tracking-tight mb-2">My Timetable</h2>
            <p className="text-slate-400 font-medium mb-8">Your weekly class schedule.</p>
            {loading ? <Spinner /> : entries.length === 0 ? <Empty icon="📋" msg="No timetable entries assigned." /> :
                <div className="space-y-6">
                    {grouped.filter(g => g.slots.length > 0).map(g => (
                        <div key={g.day}>
                            <h3 className="text-lg font-bold text-indigo-300 mb-3">{g.day}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {g.slots.map(s => (
                                    <div key={s.id} className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-lg hover:border-indigo-500/30 transition-all">
                                        <p className="text-white font-bold">{s.subject_name}</p>
                                        <p className="text-indigo-400 text-xs font-bold mt-1">{s.start_time} – {s.end_time}</p>
                                        <div className="flex gap-2 mt-2">
                                            <span className="bg-slate-800 px-2 py-1 rounded-lg text-[10px] text-slate-300 font-bold">{s.classroom_name}</span>
                                            {s.room_number && <span className="bg-slate-800 px-2 py-1 rounded-lg text-[10px] text-slate-300 font-bold">Room {s.room_number}</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
}

export default TeacherTimetable;
