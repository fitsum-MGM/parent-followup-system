import React, { useState } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { Calendar, Plus, MapPin, Clock, RefreshCw } from 'lucide-react';

function PrincipalEvents() {
    const { data: events = [], isLoading: loading, refetch } = useFetchData(['events'], '/communication/events/');
    const { mutate: createEvent } = useCreateData('/communication/events/', ['events']);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', date: '', time: '', location: '' });
    const [msg, setMsg] = useState('');

    const submit = () => {
        if (!form.title || !form.date || !form.time) return setMsg('❌ Title, date, and time are required.');
        createEvent(form, {
            onSuccess: () => { setMsg('✅ Event scheduled!'); setForm({ title: '', description: '', date: '', time: '', location: '' }); setShowForm(false); },
            onError: () => setMsg('❌ Error scheduling event.')
        });
    };

    const today = new Date().toISOString().split('T')[0];
    const upcoming = events.filter(e => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const past = events.filter(e => e.date < today).sort((a, b) => b.date.localeCompare(a.date));

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><Calendar className="text-amber-500" size={28} /> School Events</h2>
                <div className="flex gap-2">
                    <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 transition-all"><Plus size={16} /> Schedule Event</button>
                    <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
                </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Schedule and manage school events — {upcoming.length} upcoming, {past.length} past.</p>

            {msg && <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-medium text-slate-700 dark:text-slate-300">{msg}</div>}

            {showForm && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4">Schedule New Event</h3>
                    <input className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium mb-3" placeholder="Event title..." value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                        <input type="date" className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white font-medium" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
                        <input type="time" className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white font-medium" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
                        <input list="event-locations" className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium" placeholder="Location..." value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} />
                        <datalist id="event-locations">
                            <option value="School Auditorium" /><option value="School Compound" /><option value="School Sports Field" /><option value="Main Library" /><option value="Science Lab" />
                        </datalist>
                    </div>
                    <textarea rows={3} className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium resize-none mb-3" placeholder="Event description..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                    <div className="flex justify-end"><button onClick={submit} className="px-6 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600">Schedule</button></div>
                </div>
            )}

            {/* Upcoming Events */}
            {upcoming.length > 0 && (
                <div className="mb-8">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 text-lg flex items-center gap-2">📅 Upcoming Events</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcoming.map(e => (
                            <div key={e.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-amber-500/30 transition-all">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="font-bold text-slate-800 dark:text-white">{e.title}</p>
                                    <span className="text-[9px] font-bold bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">{e.date}</span>
                                </div>
                                {e.time && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1"><Clock size={10} /> {e.time}</p>}
                                {e.location && <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1"><MapPin size={10} /> {e.location}</p>}
                                {e.description && <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">{e.description}</p>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Past Events */}
            {past.length > 0 && (
                <div>
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 text-lg flex items-center gap-2">📋 Past Events</h3>
                    <div className="space-y-3">
                        {past.map(e => (
                            <div key={e.id} className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl p-4 flex items-center justify-between opacity-70">
                                <div><p className="font-bold text-slate-700 dark:text-slate-300 text-sm">{e.title}</p>{e.location && <p className="text-[10px] text-slate-500 dark:text-slate-500"><MapPin size={10} className="inline" /> {e.location}</p>}</div>
                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-500 bg-slate-200 dark:bg-white/10 px-2 py-0.5 rounded-full">{e.date}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default PrincipalEvents;
