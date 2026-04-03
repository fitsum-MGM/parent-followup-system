import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/TeacherHelpers';
import { Filter, Users } from 'lucide-react';

function TeacherDisciplinary() {
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { data: records = [], isLoading: loading } = useFetchData(['disciplinary'], '/academics/disciplinary/');
    const { mutate: createDisciplinary } = useCreateData('/academics/disciplinary/', ['disciplinary']);

    const [classFilter, setClassFilter] = useState('');
    const [form, setForm] = useState({ student: '', severity: 'WARNING', description: '', action_taken: '' });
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

    // Records filtered by class
    const filteredRecords = useMemo(() => {
        const studentIds = new Set(visibleStudents.map(s => s.id));
        return records.filter(r => studentIds.has(r.student));
    }, [records, visibleStudents]);

    const submit = () => {
        if (!form.student || !form.description) {
            setMsg('❌ Please select a student and add a description.');
            setTimeout(() => setMsg(''), 3000);
            return;
        }
        createDisciplinary(form, {
            onSuccess: () => { setMsg('✅ Record created.'); setForm({ student: '', severity: 'WARNING', description: '', action_taken: '' }); },
            onError: () => setMsg('❌ Error.')
        });
        setTimeout(() => setMsg(''), 4000);
    };

    const sevColors = {
        WARNING: 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
        MINOR: 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
        MAJOR: 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-300 border-red-200 dark:border-red-500/30',
        SUSPENSION: 'bg-red-100 dark:bg-red-700/20 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/30'
    };

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight mb-3">
                Disciplinary Records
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
                                onClick={() => { setClassFilter(c); setForm(p => ({ ...p, student: '' })); }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${activeClass === c ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-indigo-500/40'}`}
                            >
                                {c} <span className="ml-1 opacity-60">({count})</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {msg && <StatusMsg msg={msg} />}

            {classOptions.length === 0 ? <Empty msg="No classes assigned to you." /> : (
                <>
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-8 mb-8 shadow-xl">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-2">
                            File New Record
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-full">{activeClass}</span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                            <Users size={12} className="inline mr-1" />{visibleStudents.length} student{visibleStudents.length !== 1 ? 's' : ''} in class
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            <select
                                className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 focus:outline-none"
                                value={form.student}
                                onChange={e => setForm(p => ({ ...p, student: e.target.value }))}
                            >
                                <option value="">Select Student</option>
                                {visibleStudents.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {s.user_details?.first_name || ''} {s.user_details?.last_name || ''} {s.student_id_number ? `#${s.student_id_number}` : ''}
                                    </option>
                                ))}
                            </select>
                            <select
                                className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-indigo-500/50 focus:outline-none"
                                value={form.severity}
                                onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}
                            >
                                <option value="WARNING">Warning</option><option value="MINOR">Minor</option><option value="MAJOR">Major</option><option value="SUSPENSION">Suspension</option>
                            </select>
                        </div>
                        <textarea
                            className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white mb-4 placeholder-slate-400 dark:placeholder-slate-600 h-20 resize-none font-medium focus:ring-2 focus:ring-indigo-500/50 focus:outline-none"
                            placeholder="Description..."
                            value={form.description}
                            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                        />
                        <div className="flex gap-4">
                            <input
                                className="flex-1 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 font-medium focus:ring-2 focus:ring-indigo-500/50 focus:outline-none"
                                placeholder="Action taken (optional)"
                                value={form.action_taken}
                                onChange={e => setForm(p => ({ ...p, action_taken: e.target.value }))}
                            />
                            <button onClick={submit} className="px-6 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98]">Submit</button>
                        </div>
                    </div>

                    {loading ? <Spinner /> : filteredRecords.length === 0 ? <Empty icon="✅" msg="No records for this class." /> :
                        <div className="space-y-4">{filteredRecords.map(r => (
                            <div key={r.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-5 shadow-xl flex justify-between items-start">
                                <div>
                                    <p className="text-slate-800 dark:text-white font-bold">{r.student_name || studentNameMap[r.student] || `Student #${r.student}`}</p>
                                    <p className="text-slate-500 dark:text-slate-500 text-sm mt-1">{r.description}</p>
                                    {r.action_taken && <p className="text-slate-400 text-xs mt-2">Action: {r.action_taken}</p>}
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${sevColors[r.severity] || ''}`}>{r.severity}</span>
                            </div>
                        ))}</div>
                    }
                </>
            )}
        </div>
    );
}

export default TeacherDisciplinary;
