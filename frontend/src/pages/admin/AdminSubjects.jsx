import { Routes, Route, NavLink, Link, useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../../api';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { roleColors, avatarBg, Avatar, Spinner, Empty, StatusMsg, scoreColor, attBadge } from '../../components/Shared/AdminHelpers';
import { BookOpen, Plus, RefreshCw } from 'lucide-react';

function AdminSubjects() {
    const { data: subjects = [], isLoading: loading, refetch } = useFetchData(['subjects'], '/academics/subjects/');
    const { mutate: createSubject } = useCreateData('/academics/subjects/', ['subjects']);

    const [form, setForm] = useState({ name: '', code: '', department: '', credit_hours: 3 });
    const [msg, setMsg] = useState('');

    const submit = () => {
        createSubject(form, {
            onSuccess: () => { setMsg('✅ Subject created!'); setForm({ name: '', code: '', department: '', credit_hours: 3 }); },
            onError: () => setMsg('❌ Error creating subject.')
        });
    };
    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <div className="flex items-center gap-3 sm:gap-4 mb-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">Subjects</h2>
                <button onClick={() => refetch()} className="p-2 ml-2 bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 rounded-full transition-all" title="Refresh Data">
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                </button>
            </div>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-medium tracking-wide mb-6 sm:mb-8">Master subject list for the school curriculum.</p>
            {msg && <StatusMsg msg={msg} />}
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-8 mb-8 shadow-xl">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Add Subject</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 items-end">
                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Subject Name</label>
                        <input list="subject-names" className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="Select or type subject..." value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                        <datalist id="subject-names">
                            <option value="Mathematics" />
                            <option value="Physics" />
                            <option value="Chemistry" />
                            <option value="Biology" />
                            <option value="English" />
                            <option value="Amharic" />
                            <option value="History" />
                            <option value="Geography" />
                            <option value="Civics" />
                            <option value="ICT" />
                            <option value="Economics" />
                            <option value="Physical Education" />
                            <option value="Art" />
                            <option value="Music" />
                            <option value="Oromo" />
                        </datalist>
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Code</label>
                        <input className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="e.g. BIO101" value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value }))} />
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Department</label>
                        <select className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 outline-none" value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))}>
                            <option value="">Select Department...</option>
                            <option value="Natural Science">Natural Science</option>
                            <option value="Social Science">Social Science</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="Languages">Languages</option>
                            <option value="Aesthetics">Aesthetics</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Physical Education">Physical Education</option>
                            <option value="General">General</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1 w-full">
                        <label className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Credits</label>
                        <input list="credit-options" type="number" className="bg-slate-50 w-full dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium" placeholder="3" value={form.credit_hours} onChange={e => setForm(p => ({ ...p, credit_hours: +e.target.value }))} />
                        <datalist id="credit-options">
                            <option value="1" />
                            <option value="2" />
                            <option value="3" />
                            <option value="4" />
                            <option value="5" />
                        </datalist>
                    </div>
                    <button onClick={submit} className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl py-3 lg:py-0 font-bold hover:shadow-lg hover:shadow-indigo-500/20 transition-all sm:col-span-2 lg:col-span-1 h-[50px]"><Plus size={18} /> Add</button>
                </div>
            </div>
            {loading ? <Spinner /> : subjects.length === 0 ? <Empty icon={<BookOpen size={48} className="text-slate-300 dark:text-slate-600 mx-auto" />} msg="No subjects yet." /> :
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {subjects.map(s => (
                        <div key={s.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl hover:border-indigo-500/30 transition-all">
                            <p className="text-slate-800 dark:text-white font-bold text-lg">{s.name}</p>
                            <p className="text-indigo-600 dark:text-indigo-400 text-xs font-bold mt-1">{s.code || '—'}</p>
                            <div className="flex gap-3 mt-3">
                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-xs text-slate-500 dark:text-slate-300 font-bold">{s.department || 'General'}</span>
                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-xs text-slate-500 dark:text-slate-300 font-bold">{s.credit_hours} hrs</span>
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
}

export default AdminSubjects;
