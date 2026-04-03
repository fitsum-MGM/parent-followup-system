import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Calendar, MapPin, Plus } from 'lucide-react';

function AdminEvents() {
    const { data: events = [], isLoading: loading } = useFetchData(['events'], '/communication/events/');
    const { mutate: createEvent } = useCreateData('/communication/events/', ['events']);

    const [title, setTitle] = useState('');
    const [description, setDesc] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [msg, setMsg] = useState('');

    const submit = e => {
        e.preventDefault();
        createEvent({ title, description, date, time, location }, {
            onSuccess: () => { setMsg('✅ Event created!'); setTitle(''); setDesc(''); setDate(''); setTime(''); setLocation(''); },
            onError: () => setMsg('❌ Error creating event.')
        });
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-6 sm:mb-8">School Events</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6 flex items-center gap-2"><Calendar className="text-indigo-500" size={24} /> Create Event</h3>
                    <StatusMsg msg={msg} />
                    <form onSubmit={submit} className="space-y-4">
                        <input className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium" placeholder="Event title…" value={title} onChange={e => setTitle(e.target.value)} required />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Date</label>
                                <input type="date" className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium color-scheme-light dark:color-scheme-dark" value={date} onChange={e => setDate(e.target.value)} required />
                            </div>
                            <div className="flex flex-col gap-1 w-full">
                                <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Time</label>
                                <input type="time" className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium color-scheme-light dark:color-scheme-dark" value={time} onChange={e => setTime(e.target.value)} required />
                            </div>
                        </div>
                        <div className="flex flex-col gap-1 w-full">
                            <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input list="location-options" className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium" placeholder="Select or type location…" value={location} onChange={e => setLocation(e.target.value)} />
                                <datalist id="location-options">
                                    <option value="School Compound" />
                                    <option value="School Auditorium" />
                                    <option value="School Sports Field" />
                                    <option value="Main Library" />
                                    <option value="Science Lab" />
                                </datalist>
                            </div>
                        </div>
                        <textarea rows={3} className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium resize-none" placeholder="Event description…" value={description} onChange={e => setDesc(e.target.value)} />
                        <button type="submit" className="w-full relative group flex items-center justify-center py-4 mt-4 rounded-2xl font-bold text-white transition-all duration-300 overflow-hidden">
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 bg-[length:200%_auto] group-hover:bg-[position:right_center] transition-all duration-500"></div>
                            <span className="relative z-10 flex items-center justify-center gap-2 text-[15px] tracking-wide"><Plus size={20} /> Schedule Event</span>
                        </button>
                    </form>
                </div>
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Upcoming Events</h3>
                    <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                        {loading ? <Spinner /> : events.length === 0 ? <Empty icon={<Calendar size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No events scheduled." />
                            : events.map(ev => (
                                <div key={ev.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors group">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800 dark:text-white text-base tracking-wide group-hover:text-emerald-500 dark:group-hover:text-emerald-300 transition-colors">{ev.title}</h4>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 px-3 py-1.5 rounded-full uppercase tracking-widest ml-2 flex-shrink-0">{ev.date}</span>
                                            {ev.time && <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full">{ev.time}</span>}
                                        </div>
                                    </div>
                                    {ev.location && <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium flex items-center gap-1.5"><MapPin size={12} className="text-slate-400" /> {ev.location}</p>}
                                    {ev.description && <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">{ev.description}</p>}
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminEvents;
