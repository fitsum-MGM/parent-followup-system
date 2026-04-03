import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { Megaphone, Send } from 'lucide-react';

function ManageAnnouncements() {
    const { data: list = [], isLoading: loading } = useFetchData(['announcements'], '/communication/announcements/');
    const { mutate: createAnnouncement } = useCreateData('/communication/announcements/', ['announcements']);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [audience, setAudience] = useState('ALL');
    const [msg, setMsg] = useState('');

    const submit = e => {
        e.preventDefault();
        createAnnouncement({ title, content, target_audience: audience }, {
            onSuccess: () => { setMsg('✅ Posted!'); setTitle(''); setContent(''); },
            onError: () => setMsg('❌ Error posting.')
        });
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-6 sm:mb-8">Announcements</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Post New</h3>
                    <StatusMsg msg={msg} />
                    <form onSubmit={submit} className="space-y-5">
                        <input className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium" placeholder="Announcement Title" value={title} onChange={e => setTitle(e.target.value)} required />
                        <textarea rows={5} className="w-full p-4 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium resize-none" placeholder="Message content..." value={content} onChange={e => setContent(e.target.value)} required />
                        <div>
                            <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-3">Target Audience</p>
                            <div className="flex gap-2 flex-wrap">
                                {['ALL', 'TEACHER', 'PARENT', 'STUDENT'].map(a => (
                                    <button key={a} type="button" onClick={() => setAudience(a)} className={`flex-1 py-3 px-4 rounded-xl text-[11px] font-bold tracking-widest uppercase transition-all ${audience === a ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-slate-200 dark:border-white/10' : 'bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-800 dark:hover:text-white'}`}>{a}</button>
                                ))}
                            </div>
                        </div>
                        <button type="submit" className="w-full relative group flex items-center justify-center py-4 mt-4 rounded-2xl font-bold text-white transition-all duration-300 overflow-hidden">
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] group-hover:bg-[position:right_center] transition-all duration-500"></div>
                            <span className="relative z-10 flex items-center justify-center gap-2 text-[15px] tracking-wide text-white"><Send size={18} /> Publish Announcement</span>
                        </button>
                    </form>
                </div>
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10 flex flex-col">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6 flex items-center justify-between">
                        Broadcast History
                        <span className="text-xs font-bold text-indigo-600 dark:text-slate-300 bg-indigo-50 dark:bg-white/10 border border-indigo-200 dark:border-white/20 px-3 py-1 rounded-full">{list.length} Total</span>
                    </h3>
                    <div className="flex-1 overflow-y-auto space-y-4 max-h-[500px] pr-2 custom-scrollbar">
                        {loading ? <Spinner /> : list.length === 0 ? <Empty icon={<Megaphone size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No announcements yet." />
                            : list.map((a, i) => (
                                <div key={a.id} className="p-5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:border-indigo-300 dark:hover:border-white/10 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-800 dark:text-white text-base tracking-wide">{a.title}</h4>
                                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-200/50 dark:bg-slate-800/50 px-2.5 py-1 rounded-md">{new Date(a.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-3 leading-relaxed">{a.content}</p>
                                    <span className="inline-block text-[10px] font-bold tracking-widest uppercase bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 px-3 py-1 rounded-full">{a.target_audience}</span>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ManageAnnouncements;
