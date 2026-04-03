import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { Clock, Filter, RefreshCw, Layers } from 'lucide-react';

function PrincipalTimetable() {
    const { data: entries = [], isLoading: loading, refetch } = useFetchData(['timetable'], '/academics/timetable/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const [dayFilter, setDayFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');

    const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const dayLabels = { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday' };
    const dayColors = { MON: 'from-blue-500 to-blue-600', TUE: 'from-emerald-500 to-emerald-600', WED: 'from-purple-500 to-purple-600', THU: 'from-amber-500 to-amber-600', FRI: 'from-rose-500 to-rose-600', SAT: 'from-slate-500 to-slate-600' };

    const filtered = useMemo(() => {
        return entries.filter(e => {
            const matchDay = dayFilter === 'ALL' || e.day === dayFilter;
            const matchClass = classFilter === 'ALL' || String(e.classroom) === classFilter;
            return matchDay && matchClass;
        }).sort((a, b) => {
            const dayOrder = days.indexOf(a.day) - days.indexOf(b.day);
            if (dayOrder !== 0) return dayOrder;
            return (a.start_time || '').localeCompare(b.start_time || '');
        });
    }, [entries, dayFilter, classFilter]);

    // Group by day
    const grouped = useMemo(() => {
        const map = {};
        filtered.forEach(e => {
            if (!map[e.day]) map[e.day] = [];
            map[e.day].push(e);
        });
        return map;
    }, [filtered]);

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><Clock className="text-blue-500" size={28} /> School Timetable</h2>
                <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">View the weekly class schedule across all classrooms — {entries.length} total entries.</p>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-6">
                {days.map(d => (
                    <div key={d} className={`p-3 rounded-xl text-center ${dayFilter === d ? `bg-gradient-to-br ${dayColors[d]} text-white` : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'} cursor-pointer transition-all hover:shadow-md`} onClick={() => setDayFilter(dayFilter === d ? 'ALL' : d)}>
                        <p className="text-lg font-black">{entries.filter(e => e.day === d).length}</p>
                        <p className="text-[9px] font-bold uppercase tracking-widest opacity-80">{d}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="flex gap-2 flex-wrap">
                    <button onClick={() => setDayFilter('ALL')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${dayFilter === 'ALL' ? 'bg-amber-500 text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>All Days</button>
                    {days.map(d => (
                        <button key={d} onClick={() => setDayFilter(d)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${dayFilter === d ? 'bg-amber-500 text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>{dayLabels[d]}</button>
                    ))}
                </div>
                <select className="px-4 py-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium text-sm" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                    <option value="ALL">All Classrooms</option>
                    {classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>

            {/* Timetable Display */}
            {Object.keys(grouped).length === 0 ? <p className="text-center py-10 text-slate-500 font-medium">No timetable entries found.</p> :
                <div className="space-y-6">
                    {days.filter(d => grouped[d]).map(day => (
                        <div key={day}>
                            <h3 className="font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                                <span className={`w-3 h-3 rounded-full bg-gradient-to-br ${dayColors[day]}`}></span>
                                {dayLabels[day]} <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">({grouped[day].length} classes)</span>
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                {grouped[day].map(e => (
                                    <div key={e.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4 hover:border-blue-500/30 transition-all">
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-bold text-slate-800 dark:text-white text-sm">{e.subject_name}</p>
                                            <span className="text-[9px] font-bold bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded-full">{e.start_time} - {e.end_time}</span>
                                        </div>
                                        <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400">
                                            <p className="flex items-center gap-1"><Layers size={10} /> {e.classroom_name}</p>
                                            <p>👨‍🏫 {e.teacher_name || '—'}</p>
                                            {e.room_number && <p>🚪 {e.room_number}</p>}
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

export default PrincipalTimetable;
