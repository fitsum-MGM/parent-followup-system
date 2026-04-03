import React, { useState } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { Megaphone, Plus, RefreshCw } from 'lucide-react';

function PrincipalAnnouncements() {
    const { data: anns = [], isLoading: loading, refetch } = useFetchData(['announcements'], '/communication/announcements/');
    const { mutate: createAnn } = useCreateData('/communication/announcements/', ['announcements']);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', content: '' });
    const [msg, setMsg] = useState('');

    const submit = () => {
        if (!form.title || !form.content) return setMsg('❌ Title and content required.');
        createAnn(form, {
            onSuccess: () => { setMsg('✅ Announcement published!'); setForm({ title: '', content: '' }); setShowForm(false); },
            onError: () => setMsg('❌ Error publishing.')
        });
    };

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><Megaphone className="text-indigo-500" size={28} /> Announcements</h2>
                <div className="flex gap-2">
                    <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all"><Plus size={16} /> New Announcement</button>
                    <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
                </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Post and manage school-wide announcements — {anns.length} total.</p>

            {msg && <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-medium text-slate-700 dark:text-slate-300">{msg}</div>}

            {showForm && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4">Publish Announcement</h3>
                    <input className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium mb-3" placeholder="Announcement title..." value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
                    <textarea rows={4} className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium resize-none mb-3" placeholder="Announcement content..." value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} />
                    <div className="flex justify-end"><button onClick={submit} className="px-6 py-2.5 bg-indigo-500 text-white rounded-xl font-bold text-sm hover:bg-indigo-600">Publish</button></div>
                </div>
            )}

            <div className="space-y-4">
                {anns.length === 0 ? <p className="text-center py-10 text-slate-500 font-medium">No announcements yet.</p> :
                    anns.map(a => (
                        <div key={a.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 border-l-4 border-l-indigo-500 hover:shadow-lg transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <p className="font-bold text-slate-800 dark:text-white text-lg">{a.title}</p>
                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/10 px-3 py-1 rounded-full">{new Date(a.created_at || a.date_posted).toLocaleDateString()}</span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{a.content}</p>
                            {a.author_name && <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 font-medium">— {a.author_name}</p>}
                        </div>
                    ))
                }
            </div>
        </div>
    );
}

export default PrincipalAnnouncements;
