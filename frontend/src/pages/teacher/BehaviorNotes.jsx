import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/TeacherHelpers';
import { Filter, Users } from 'lucide-react';

function BehaviorNotes() {
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { data: history = [] } = useFetchData(['behavior'], '/academics/behavior/');
    const { mutate: createBehavior } = useCreateData('/academics/behavior/', ['behavior']);

    const [classFilter, setClassFilter] = useState('');
    const [selected, setSelected] = useState('');
    const [desc, setDesc] = useState('');
    const [msg, setMsg] = useState('');

    // Class options from teacher's students
    const classOptions = useMemo(() =>
        [...new Set(students.map(s => s.assigned_class || s.classroom_name).filter(Boolean))].sort(),
        [students]
    );

    const activeClass = classFilter || classOptions[0] || '';

    // Students in selected class
    const visibleStudents = useMemo(() =>
        students.filter(s => (s.assigned_class || s.classroom_name) === activeClass),
        [students, activeClass]
    );

    // Student name map
    const studentNameMap = useMemo(() => {
        const map = {};
        students.forEach(s => {
            map[s.id] = `${s.user_details?.first_name || ''} ${s.user_details?.last_name || ''}`.trim() || `Student #${s.id}`;
        });
        return map;
    }, [students]);

    // History filtered by class
    const filteredHistory = useMemo(() => {
        const studentIds = new Set(visibleStudents.map(s => s.id));
        return history.filter(n => studentIds.has(n.student));
    }, [history, visibleStudents]);

    const submit = e => {
        e.preventDefault();
        createBehavior({ student: selected, description: desc }, {
            onSuccess: () => { setMsg('✅ Note saved.'); setDesc(''); setSelected(''); },
            onError: () => setMsg('❌ Error saving note.')
        });
        setTimeout(() => setMsg(''), 4000);
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-3">
                Behavior Notes
            </h2>

            {/* Class filter bar */}
            <div className="flex items-center gap-2 mb-6 flex-wrap">
                <Filter size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Class:</span>
                <div className="flex flex-wrap gap-2">
                    {classOptions.map(c => {
                        const count = students.filter(s => (s.assigned_class || s.classroom_name) === c).length;
                        return (
                            <button
                                key={c}
                                onClick={() => { setClassFilter(c); setSelected(''); }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeClass === c ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-amber-500/40'}`}
                            >
                                {c} <span className="ml-1 opacity-60">({count})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {classOptions.length === 0 ? <Empty msg="No classes assigned to you." /> : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                            <span className="text-2xl">✍️</span> Add Note
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">{activeClass}</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            <Users size={12} className="inline mr-1" />{visibleStudents.length} student{visibleStudents.length !== 1 ? 's' : ''} in class
                        </p>
                        <StatusMsg msg={msg} />
                        <form onSubmit={submit} className="space-y-5">
                            <select
                                className="w-full p-4 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white focus:ring-2 focus:ring-amber-500/50 focus:outline-none transition-all appearance-none"
                                value={selected}
                                onChange={e => setSelected(e.target.value)}
                                required
                            >
                                <option value="" className="text-slate-800">— Select student —</option>
                                {visibleStudents.map(s => (
                                    <option key={s.id} value={s.id} className="text-slate-800">
                                        {s.user_details?.first_name || 'Student'} {s.user_details?.last_name || ''} {s.student_id_number ? `#${s.student_id_number}` : ''}
                                    </option>
                                ))}
                            </select>
                            <textarea
                                rows={5}
                                className="w-full p-4 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-amber-500/50 focus:outline-none transition-all resize-none"
                                placeholder="Describe the behavior incident or compliment…"
                                value={desc}
                                onChange={e => setDesc(e.target.value)}
                                required
                            />
                            <button type="submit" className="w-full py-4 mt-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-bold rounded-2xl transition-all shadow-lg shadow-amber-500/25 active:scale-[0.98]">Save Note</button>
                        </form>
                    </div>

                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-white/10">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-3">
                            <span className="text-2xl">📋</span> Recent Notes
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">{activeClass}</span>
                        </h3>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-4">{filteredHistory.length} note{filteredHistory.length !== 1 ? 's' : ''}</p>
                        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                            {filteredHistory.length === 0 ? <Empty msg="No notes for this class yet." />
                                : filteredHistory.map(n => (
                                    <div key={n.id} className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 backdrop-blur-md">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                                                {studentNameMap[n.student] || `Student #${n.student}`}
                                            </span>
                                        </div>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{n.description}</p>
                                        <div className="mt-3 flex items-center gap-2">
                                            <span className="text-[10px] font-bold tracking-widest uppercase text-amber-500/70">{new Date(n.date_recorded).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}

export default BehaviorNotes;
