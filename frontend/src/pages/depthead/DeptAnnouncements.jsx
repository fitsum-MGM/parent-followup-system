import React, { useState } from 'react';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/DeptHeadHelpers';
import { Megaphone, Send, Trash2, Calendar, Search } from 'lucide-react';

function DeptAnnouncements() {
    const { data: anns = [], isLoading, refetch } = useFetchData(['announcements'], '/communication/announcements/');
    const { mutate: postAnn, isPending: creating } = useCreateData('/communication/announcements/', ['announcements']);
    const { mutate: delAnn, isPending: deleting } = useDeleteData(id => `/communication/announcements/${id}/`, ['announcements']);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [search, setSearch] = useState('');
    const [msg, setMsg] = useState('');

    const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

    const post = () => {
        if (!title.trim() || !content.trim()) return showMsg('❌ Please fill in both title and content.');
        postAnn({ title, content, target_audience: 'ALL' }, {
            onSuccess: () => {
                setTitle(''); setContent(''); showMsg('✅ Announcement broadcasted successfully!');
            },
            onError: () => showMsg('❌ Failed to post announcement.')
        });
    };

    const handleDelete = (id) => {
        if (!window.confirm("Are you sure you want to delete this announcement?")) return;
        delAnn(id, {
            onSuccess: () => showMsg('✅ Announcement deleted.'),
            onError: () => showMsg('❌ Failed to delete announcement.')
        });
    };

    const filtered = anns.filter(a => {
        const term = search.toLowerCase();
        return a.title.toLowerCase().includes(term) || a.content.toLowerCase().includes(term);
    });

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <Megaphone className="text-amber-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Broadcast Center</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Publish important updates and announcements for your department.</p>
                    </div>
                </div>
            </div>

            <StatusMsg msg={msg} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Compose Form */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                            <Send size={18} className="text-amber-500" /> New Announcement
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1 block mb-2">Announcement Title</label>
                                <input
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-amber-500/50 outline-none transition-all font-semibold placeholder-slate-400"
                                    placeholder="E.g. Department Meeting Next Week"
                                    value={title} onChange={e => setTitle(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1 block mb-2">Full Content</label>
                                <textarea
                                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-slate-800 dark:text-white focus:ring-2 focus:ring-amber-500/50 outline-none transition-all h-40 resize-none font-medium text-sm leading-relaxed placeholder-slate-400"
                                    placeholder="Write the full message details here..."
                                    value={content} onChange={e => setContent(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={post}
                                disabled={creating}
                                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-amber-500/20 hover:shadow-orange-500/30 hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {creating ? <div className="w-5 h-5 border-2 border-white border-t-transparent flex items-center justify-center rounded-full animate-spin" /> : <><Megaphone size={16} /> Broadcast Now</>}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Announcement Feed */}
                <div className="lg:col-span-7 flex flex-col">
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl flex-1 flex flex-col h-full min-h-[500px]">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2 m-0">
                                History
                            </h3>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                <input
                                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg text-slate-800 dark:text-white placeholder-slate-400 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                                    placeholder="Filter historical posts..."
                                    value={search} onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                            {isLoading ? <Spinner /> : filtered.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center py-20">
                                    <Empty msg="No announcements found." icon="💬" />
                                </div>
                            ) : (
                                filtered.map(a => (
                                    <div key={a.id} className="p-5 rounded-2xl bg-amber-50/50 dark:bg-white/5 border border-amber-100 dark:border-white/10 border-l-4 border-l-amber-500 hover:border-amber-300 dark:hover:border-amber-500/30 transition-colors group relative">
                                        <div className="flex justify-between items-start mb-2 gap-4">
                                            <h4 className="font-extrabold text-slate-800 dark:text-white text-base leading-tight">
                                                {a.title}
                                            </h4>
                                            <button
                                                onClick={() => handleDelete(a.id)}
                                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-all opacity-0 group-hover:opacity-100 flex-shrink-0 -mt-1 -mr-1"
                                                title="Delete Announcement"
                                                disabled={deleting}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                                            {a.content}
                                        </p>

                                        <div className="mt-4 pt-3 border-t border-amber-500/10 flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                            <Calendar size={12} className="text-amber-500" />
                                            {new Date(a.date_posted || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.3); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.5); }
            `}</style>
        </div>
    );
}

export default DeptAnnouncements;
