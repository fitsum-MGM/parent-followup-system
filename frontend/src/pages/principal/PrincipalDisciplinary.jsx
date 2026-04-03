import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/PrincipalHelpers';
import { ShieldAlert, Search, Plus, AlertTriangle, RefreshCw } from 'lucide-react';

function PrincipalDisciplinary() {
    const { data: records = [], isLoading: loading, refetch } = useFetchData(['disciplinary'], '/academics/disciplinary/');
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { mutate: createRecord } = useCreateData('/academics/disciplinary/', ['disciplinary']);
    const [search, setSearch] = useState('');
    const [sevFilter, setSevFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ student: '', severity: 'WARNING', description: '', action_taken: '', parent_notified: false });
    const [msg, setMsg] = useState('');

    const studentClassMap = useMemo(() => {
        const map = {};
        students.forEach(s => { map[s.id] = s.assigned_class || '—'; });
        return map;
    }, [students]);
    const classOptions = useMemo(() => [...new Set(students.map(s => s.assigned_class).filter(Boolean))].sort(), [students]);

    const sevColors = {
        WARNING: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
        MINOR: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
        MAJOR: 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20',
        SUSPENSION: 'bg-red-100 dark:bg-red-700/20 text-red-700 dark:text-red-500 border-red-300 dark:border-red-700/20',
    };

    const filtered = useMemo(() => {
        return records.filter(r => {
            const matchSearch = search === '' || (r.student_name || '').toLowerCase().includes(search.toLowerCase()) || (r.description || '').toLowerCase().includes(search.toLowerCase());
            const matchSev = sevFilter === 'ALL' || r.severity === sevFilter;
            const cls = studentClassMap[r.student] || '—';
            const matchClass = classFilter === 'ALL' || cls === classFilter;
            return matchSearch && matchSev && matchClass;
        });
    }, [records, search, sevFilter, classFilter, studentClassMap]);

    const stats = useMemo(() => ({
        total: records.length,
        warnings: records.filter(r => r.severity === 'WARNING').length,
        major: records.filter(r => r.severity === 'MAJOR').length,
        suspensions: records.filter(r => r.severity === 'SUSPENSION').length,
    }), [records]);

    const submit = () => {
        if (!form.student || !form.description) return setMsg('❌ Student and description are required.');
        createRecord(form, {
            onSuccess: () => { setMsg('✅ Record created!'); setForm({ student: '', severity: 'WARNING', description: '', action_taken: '', parent_notified: false }); setShowForm(false); },
            onError: () => setMsg('❌ Error creating record.')
        });
    };

    if (loading) return <div className="p-8"><Spinner /></div>;

    return (
        <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3"><ShieldAlert className="text-red-500" size={28} /> Disciplinary Records</h2>
                <div className="flex gap-2">
                    <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-all"><Plus size={16} /> Issue Record</button>
                    <button onClick={() => refetch()} className="p-2 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-500 hover:text-amber-600 rounded-full transition-all"><RefreshCw size={16} /></button>
                </div>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Manage student disciplinary actions and records — {stats.total} total records.</p>

            {msg && <div className="mb-4 p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-medium text-slate-700 dark:text-slate-300">{msg}</div>}

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[['Total', stats.total, 'from-slate-500 to-slate-700'], ['Warnings', stats.warnings, 'from-amber-500 to-orange-600'], ['Major', stats.major, 'from-red-500 to-rose-600'], ['Suspensions', stats.suspensions, 'from-red-700 to-red-900']].map(([l, v, c]) => (
                    <div key={l} className={`bg-gradient-to-br ${c} rounded-2xl p-4 text-center`}>
                        <p className="text-2xl font-black text-white">{v}</p>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest">{l}</p>
                    </div>
                ))}
            </div>

            {/* Create Form */}
            {showForm && (
                <div className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-6 mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4">Issue Disciplinary Record</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <select className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white font-medium" value={form.student} onChange={e => setForm(p => ({ ...p, student: e.target.value }))}>
                            <option value="">Select Student</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.user_first_name} {s.user_last_name} ({s.student_id_number})</option>)}
                        </select>
                        <select className="p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white font-medium" value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}>
                            <option value="WARNING">Warning</option><option value="MINOR">Minor</option><option value="MAJOR">Major</option><option value="SUSPENSION">Suspension</option>
                        </select>
                    </div>
                    <textarea rows={2} className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium resize-none mb-3" placeholder="Description of the incident..." value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
                    <textarea rows={2} className="w-full p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium resize-none mb-3" placeholder="Action taken..." value={form.action_taken} onChange={e => setForm(p => ({ ...p, action_taken: e.target.value }))} />
                    <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 font-medium"><input type="checkbox" checked={form.parent_notified} onChange={e => setForm(p => ({ ...p, parent_notified: e.target.checked }))} className="rounded" /> Parent Notified</label>
                        <button onClick={submit} className="px-6 py-2.5 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600">Submit Record</button>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col gap-3 mb-6">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input className="w-full pl-11 pr-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50" placeholder="Search by student or description..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                    <select className="px-4 py-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
                        <option value="ALL">All Classes</option>
                        {classOptions.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {['ALL', 'WARNING', 'MINOR', 'MAJOR', 'SUSPENSION'].map(s => (
                        <button key={s} onClick={() => setSevFilter(s)} className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${sevFilter === s ? 'bg-amber-500 text-white' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'}`}>
                            {s === 'ALL' ? 'All' : s}
                        </button>
                    ))}
                    <span className="ml-auto text-xs text-slate-500 dark:text-slate-400 self-center font-medium">{filtered.length} records</span>
                </div>
            </div>

            {/* Records */}
            <div className="space-y-3">
                {filtered.length === 0 ? <p className="text-center py-10 text-slate-500 font-medium">No disciplinary records found.</p> :
                    filtered.map(r => (
                        <div key={r.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl p-5 hover:border-red-500/20 transition-all">
                            <div className="flex justify-between items-start mb-2">
                                <div><p className="font-bold text-slate-800 dark:text-white">{r.student_name}</p><p className="text-xs text-slate-500 dark:text-slate-500 mt-0.5">{new Date(r.created_at || r.date || Date.now()).toLocaleDateString()}</p></div>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${sevColors[r.severity] || ''}`}>{r.severity}</span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">{r.description}</p>
                            {r.action_taken && <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 p-2 rounded-lg">⚡ Action: {r.action_taken}</p>}
                            {r.parent_notified && <span className="inline-block mt-2 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full">✓ Parent Notified</span>}
                        </div>
                    ))
                }
            </div>
        </div>
    );
}

export default PrincipalDisciplinary;
