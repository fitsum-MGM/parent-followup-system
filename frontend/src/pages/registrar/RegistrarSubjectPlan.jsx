import React, { useState, useMemo } from 'react';
import { useFetchData } from '../../hooks/useApi';
import api from '../../api';
import {
    BookOpen, Plus, Trash2, Edit2, Check, X, ChevronDown,
    Layers, FlaskConical, Globe, Search, RefreshCw, BookMarked,
    Library, Hash, Tag, Clock, GraduationCap, ChevronRight,
    CheckSquare, Square, AlertCircle, Filter, Eye
} from 'lucide-react';

const GRADES = Array.from({ length: 12 }, (_, i) => String(i + 1));
const SEMESTERS = [{ value: '1', label: 'Semester 1' }, { value: '2', label: 'Semester 2' }];
const STREAMS = [
    { value: '', label: 'N/A (Grades 1–10)' },
    { value: 'NATURAL', label: 'Natural Science', icon: <FlaskConical size={12} /> },
    { value: 'SOCIAL', label: 'Social Science', icon: <Globe size={12} /> },
];

const iClass = 'bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-slate-800 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-fuchsia-500/40 w-full';

/* ── Dept colour map ── */
const DEPT_COLORS = {
    'Natural Science': 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20',
    'Social Science': 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/20',
    'Mathematics': 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/20',
    'Language': 'bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/20',
    'Technology': 'bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/20',
    'General': 'bg-slate-50 dark:bg-slate-700/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600',
};
const deptColor = (dept) => DEPT_COLORS[dept] || DEPT_COLORS['General'];

/* ── Pill chip ── */
function Pill({ label, onRemove, color = 'fuchsia' }) {
    const colors = {
        fuchsia: 'bg-fuchsia-50 dark:bg-fuchsia-500/10 border-fuchsia-200 dark:border-fuchsia-500/30 text-fuchsia-700 dark:text-fuchsia-300',
        indigo: 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300',
    };
    return (
        <span className={`flex items-center gap-1 border text-xs font-semibold px-2.5 py-1 rounded-full ${colors[color]}`}>
            {label}
            {onRemove && (
                <button type="button" onClick={onRemove} className="hover:text-red-500 transition-colors ml-0.5">
                    <X size={10} />
                </button>
            )}
        </span>
    );
}

/* ── Subject Card in catalog ── */
function SubjectCard({ subject, isSelected, onToggle }) {
    return (
        <button
            type="button"
            onClick={onToggle}
            className={`w-full text-left p-3.5 rounded-xl border transition-all group relative ${isSelected
                ? 'bg-fuchsia-50 dark:bg-fuchsia-500/15 border-fuchsia-400 dark:border-fuchsia-500/50 shadow-sm shadow-fuchsia-200 dark:shadow-fuchsia-500/10'
                : 'bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/60 hover:border-fuchsia-300 dark:hover:border-fuchsia-500/30 hover:shadow-sm'
                }`}
        >
            <div className="flex items-start gap-2.5">
                <span className={`mt-0.5 shrink-0 ${isSelected ? 'text-fuchsia-600 dark:text-fuchsia-400' : 'text-slate-300 dark:text-slate-600 group-hover:text-fuchsia-400'}`}>
                    {isSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                    <p className={`font-semibold text-sm leading-tight truncate ${isSelected ? 'text-fuchsia-800 dark:text-fuchsia-200' : 'text-slate-800 dark:text-white'}`}>
                        {subject.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                        {subject.code && (
                            <span className="flex items-center gap-0.5 text-[10px] font-mono text-slate-400 dark:text-slate-500">
                                <Hash size={9} />{subject.code}
                            </span>
                        )}
                        {subject.credit_hours && (
                            <span className="flex items-center gap-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                                <Clock size={9} />{subject.credit_hours}hr
                            </span>
                        )}
                        {subject.department && (
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${deptColor(subject.department)}`}>
                                {subject.department}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </button>
    );
}

/* ── Plan Card ── */
function PlanCard({ plan, onEdit, onDelete }) {
    const streamMeta = STREAMS.find(s => s.value === plan.stream) || STREAMS[0];
    const gradeLabel = `Grade ${plan.grade_level}`;
    const semLabel = plan.semester === '1' ? 'Sem 1' : 'Sem 2';

    return (
        <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white text-[11px] font-black px-2.5 py-1 rounded-full">
                        {gradeLabel}
                    </span>
                    <span className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {semLabel}
                    </span>
                    {plan.stream && (
                        <span className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 text-[11px] font-bold px-2 py-0.5 rounded-full">
                            {streamMeta.icon} {streamMeta.label}
                        </span>
                    )}
                    {plan.academic_year_name && (
                        <span className="text-[10px] text-slate-400 font-medium">{plan.academic_year_name}</span>
                    )}
                </div>
                <div className="flex gap-1 shrink-0">
                    <button onClick={() => onEdit(plan)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors">
                        <Edit2 size={13} />
                    </button>
                    <button onClick={() => onDelete(plan.id)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={13} />
                    </button>
                </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
                {plan.subjects?.length
                    ? plan.subjects.map(s => <Pill key={s.id} label={s.name} />)
                    : <span className="text-xs text-slate-400 italic">No subjects assigned yet</span>
                }
            </div>
            <p className="text-[10px] text-slate-400 mt-2.5 font-medium">
                {plan.subjects?.length || 0} subject{plan.subjects?.length !== 1 ? 's' : ''} assigned
            </p>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
export default function RegistrarSubjectPlan() {
    const { data: subjects = [], isLoading: subjectsLoading } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: academicYears = [] } = useFetchData(['academicYears'], '/academics/academic-years/');
    const { data: plans = [], isLoading: plansLoading, refetch } = useFetchData(['gradeSubjectPlans'], '/academics/grade-subject-plans/');

    /* ── Form state ── */
    const [form, setForm] = useState({ grade_level: '9', semester: '1', stream: '', academic_year: '' });
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [catalogSearch, setCatalogSearch] = useState('');
    const [catalogDept, setCatalogDept] = useState('');
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);

    /* ── List filters ── */
    const [filterGrade, setFilterGrade] = useState('');
    const [filterSemester, setFilterSemester] = useState('');

    /* ── View mode: 'assign' or 'catalog' ── */
    const [view, setView] = useState('assign'); // 'assign' | 'catalog'

    const showMsg = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg({ type: '', text: '' }), 4500); };

    /* ── Unique departments from subjects ── */
    const departments = useMemo(() => {
        const depts = new Set(subjects.map(s => s.department).filter(Boolean));
        return Array.from(depts).sort();
    }, [subjects]);

    /* ── Catalog filter ── */
    const catalogFiltered = useMemo(() => {
        const q = catalogSearch.toLowerCase();
        return subjects.filter(s =>
            (!catalogDept || s.department === catalogDept) &&
            (!q || s.name.toLowerCase().includes(q) || (s.code || '').toLowerCase().includes(q))
        );
    }, [subjects, catalogSearch, catalogDept]);

    /* ── Selected subject IDs for quick lookup ── */
    const selectedIds = useMemo(() => new Set(selectedSubjects.map(s => s.id)), [selectedSubjects]);

    const toggleSubject = (s) => {
        setSelectedSubjects(prev =>
            prev.find(x => x.id === s.id) ? prev.filter(x => x.id !== s.id) : [...prev, s]
        );
    };

    /* ── Stream only for Grade 11-12 ── */
    const showStream = ['11', '12'].includes(form.grade_level);

    /* ── Edit ── */
    const startEdit = (plan) => {
        setEditingId(plan.id);
        setForm({
            grade_level: plan.grade_level,
            semester: plan.semester,
            stream: plan.stream || '',
            academic_year: plan.academic_year || '',
        });
        setSelectedSubjects(plan.subjects || []);
        setView('assign');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const cancelEdit = () => {
        setEditingId(null);
        setForm({ grade_level: '9', semester: '1', stream: '', academic_year: '' });
        setSelectedSubjects([]);
    };

    /* ── Save ── */
    const handleSave = async () => {
        if (selectedSubjects.length === 0) return showMsg('error', '❌ Please select at least one subject.');
        setSaving(true);
        const payload = {
            grade_level: form.grade_level,
            semester: form.semester,
            stream: showStream ? form.stream : '',
            academic_year: form.academic_year || null,
            subject_ids: selectedSubjects.map(s => s.id),
        };
        try {
            if (editingId) {
                await api.patch(`/academics/grade-subject-plans/${editingId}/`, payload);
                showMsg('success', '✅ Plan updated successfully!');
            } else {
                await api.post('/academics/grade-subject-plans/', payload);
                showMsg('success', '✅ Subject plan created!');
            }
            refetch();
            cancelEdit();
        } catch (err) {
            const detail = err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Error saving plan.';
            showMsg('error', `❌ ${detail}`);
        } finally {
            setSaving(false);
        }
    };

    /* ── Delete ── */
    const handleDelete = async (id) => {
        try {
            await api.delete(`/academics/grade-subject-plans/${id}/`);
            showMsg('success', '✅ Plan deleted.');
            refetch();
            setConfirmDelete(null);
        } catch {
            showMsg('error', '❌ Error deleting plan.');
        }
    };

    /* ── Filtered plan list ── */
    const filteredPlans = useMemo(() => plans.filter(p =>
        (!filterGrade || p.grade_level === filterGrade) &&
        (!filterSemester || p.semester === filterSemester)
    ), [plans, filterGrade, filterSemester]);

    /* ══════════ RENDER ══════════ */
    return (
        <div className="p-4 sm:p-7 lg:p-10 max-w-7xl">

            {/* ── Page Header ── */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-1">
                    <BookMarked className="text-fuchsia-500" size={26} />
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-rose-500 dark:from-fuchsia-300 dark:to-rose-300 tracking-tight">
                        Grade Subject Plans
                    </h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Assign admin-created subjects to each grade level per semester. Build the curriculum plan for every class.
                </p>
            </div>

            {/* ── Tab bar ── */}
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl w-fit mb-7">
                <button
                    onClick={() => setView('assign')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${view === 'assign'
                        ? 'bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white shadow-lg shadow-fuchsia-500/25'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'
                        }`}
                >
                    <GraduationCap size={13} /> Assign Subjects
                </button>
                <button
                    onClick={() => setView('catalog')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${view === 'catalog'
                        ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/25'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'
                        }`}
                >
                    <Library size={13} /> Subject Catalog
                    <span className="ml-1 bg-white/20 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                        {subjects.length}
                    </span>
                </button>
            </div>

            {/* ── Status message ── */}
            {msg.text && (
                <div className={`mb-5 p-4 rounded-xl border text-sm font-medium flex items-center gap-2 ${msg.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
                    }`}>
                    {msg.type === 'success' ? <Check size={15} /> : <AlertCircle size={15} />}
                    {msg.text}
                </div>
            )}

            {/* ══ ASSIGN VIEW ══════════════════════════════════════════════════════ */}
            {view === 'assign' && (
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

                    {/* ── Left: Form + Subject selector ── */}
                    <div className="xl:col-span-3 space-y-5">

                        {/* Form card */}
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-7 shadow-xl">
                            <h3 className="text-sm font-black text-slate-800 dark:text-white mb-5 flex items-center gap-2 uppercase tracking-widest">
                                {editingId
                                    ? <><Edit2 size={15} className="text-fuchsia-500" /> Edit Plan</>
                                    : <><Plus size={15} className="text-fuchsia-500" /> New Grade Subject Plan</>
                                }
                            </h3>

                            {/* Selectors row */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                                {/* Grade */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Grade</label>
                                    <select className={iClass} value={form.grade_level}
                                        onChange={e => setForm(p => ({ ...p, grade_level: e.target.value, stream: '' }))}>
                                        {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                                    </select>
                                </div>
                                {/* Semester */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Semester</label>
                                    <select className={iClass} value={form.semester}
                                        onChange={e => setForm(p => ({ ...p, semester: e.target.value }))}>
                                        {SEMESTERS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                {/* Stream */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                                        Stream {!showStream && <span className="normal-case font-medium">(11–12 only)</span>}
                                    </label>
                                    <select className={iClass} value={form.stream}
                                        onChange={e => setForm(p => ({ ...p, stream: e.target.value }))}
                                        disabled={!showStream}>
                                        {STREAMS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                    </select>
                                </div>
                                {/* Academic Year */}
                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Acad. Year</label>
                                    <select className={iClass} value={form.academic_year}
                                        onChange={e => setForm(p => ({ ...p, academic_year: e.target.value }))}>
                                        <option value="">— Any —</option>
                                        {academicYears.map(y => (
                                            <option key={y.id} value={y.id}>{y.name}{y.is_current ? ' ★' : ''}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Context banner */}
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mb-5">
                                <GraduationCap size={14} className="text-fuchsia-500 shrink-0" />
                                Configuring subjects for <strong className="text-slate-700 dark:text-white">Grade {form.grade_level}</strong>,{' '}
                                Semester <strong className="text-slate-700 dark:text-white">{form.semester}</strong>
                                {showStream && form.stream && <> · <strong className="text-amber-600 dark:text-amber-400">{STREAMS.find(s => s.value === form.stream)?.label}</strong></>}
                            </div>

                            {/* Selected subjects pills */}
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        Selected Subjects
                                        {selectedSubjects.length > 0 && (
                                            <span className="ml-2 bg-fuchsia-100 dark:bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300 px-1.5 py-0.5 rounded-full normal-case font-black">
                                                {selectedSubjects.length}
                                            </span>
                                        )}
                                    </label>
                                    {selectedSubjects.length > 0 && (
                                        <button type="button" onClick={() => setSelectedSubjects([])}
                                            className="text-[10px] text-rose-500 hover:text-rose-600 font-bold">
                                            Clear all
                                        </button>
                                    )}
                                </div>
                                <div className="min-h-[48px] p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 flex flex-wrap gap-1.5">
                                    {selectedSubjects.length === 0
                                        ? <span className="text-xs text-slate-400 italic m-auto">No subjects selected — choose from the catalog below</span>
                                        : selectedSubjects.map(s => (
                                            <Pill key={s.id} label={s.name} onRemove={() => toggleSubject(s)} />
                                        ))
                                    }
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={handleSave}
                                    disabled={saving || selectedSubjects.length === 0}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white rounded-xl text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-fuchsia-500/20"
                                >
                                    {saving ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                                    {editingId ? 'Update Plan' : 'Save Plan'}
                                </button>
                                {editingId && (
                                    <button onClick={cancelEdit}
                                        className="flex items-center gap-2 px-5 py-3 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-bold transition-all">
                                        <X size={14} /> Cancel Edit
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* ── Inline Subject Catalog for selection ── */}
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-7 shadow-xl">
                            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 dark:text-white flex items-center gap-2">
                                    <Library size={15} className="text-indigo-500" /> Admin Subject Catalog
                                    <span className="text-[10px] normal-case font-semibold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30">
                                        {subjects.length} subjects
                                    </span>
                                </h3>
                                <div className="flex items-center gap-2 flex-wrap">
                                    {/* Dept filter */}
                                    <select className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white font-medium"
                                        value={catalogDept} onChange={e => setCatalogDept(e.target.value)}>
                                        <option value="">All Departments</option>
                                        {departments.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                    {/* Search */}
                                    <div className="relative">
                                        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            className="pl-7 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 w-36"
                                            placeholder="Search..."
                                            value={catalogSearch}
                                            onChange={e => setCatalogSearch(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {subjectsLoading ? (
                                <div className="flex items-center justify-center py-10 text-slate-400">
                                    <RefreshCw size={22} className="animate-spin" />
                                </div>
                            ) : catalogFiltered.length === 0 ? (
                                <div className="text-center py-10 text-slate-400">
                                    <BookOpen size={36} className="mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No subjects found. Admin needs to create subjects first.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                                    {catalogFiltered.map(s => (
                                        <SubjectCard
                                            key={s.id}
                                            subject={s}
                                            isSelected={selectedIds.has(s.id)}
                                            onToggle={() => toggleSubject(s)}
                                        />
                                    ))}
                                </div>
                            )}

                            {catalogFiltered.length > 0 && (
                                <p className="mt-3 text-[10px] text-slate-400 text-center">
                                    Click a subject to add/remove · {selectedSubjects.length} selected
                                </p>
                            )}
                        </div>
                    </div>

                    {/* ── Right: Existing plans list ── */}
                    <div className="xl:col-span-2">
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 shadow-xl sticky top-4">
                            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                                <h3 className="text-sm font-black uppercase tracking-widest text-slate-700 dark:text-white flex items-center gap-2">
                                    <Layers size={15} className="text-indigo-500" /> Existing Plans
                                    <span className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full font-bold">{filteredPlans.length}</span>
                                </h3>
                                <button onClick={() => refetch()}
                                    className="p-1.5 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg text-slate-400 hover:text-fuchsia-500 transition-colors">
                                    <RefreshCw size={13} />
                                </button>
                            </div>

                            {/* Filters */}
                            <div className="flex gap-2 mb-4">
                                <select className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white"
                                    value={filterGrade} onChange={e => setFilterGrade(e.target.value)}>
                                    <option value="">All Grades</option>
                                    {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
                                </select>
                                <select className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-white"
                                    value={filterSemester} onChange={e => setFilterSemester(e.target.value)}>
                                    <option value="">Both Sems</option>
                                    {SEMESTERS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </select>
                            </div>

                            {plansLoading ? (
                                <div className="flex items-center justify-center py-10 text-slate-400">
                                    <RefreshCw size={22} className="animate-spin" />
                                </div>
                            ) : filteredPlans.length === 0 ? (
                                <div className="text-center py-10 text-slate-400">
                                    <BookOpen size={36} className="mx-auto mb-2 opacity-30" />
                                    <p className="text-xs">No plans yet. Create one on the left.</p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                                    {filteredPlans.map(plan => (
                                        <div key={plan.id}>
                                            <PlanCard
                                                plan={plan}
                                                onEdit={startEdit}
                                                onDelete={(id) => setConfirmDelete(id)}
                                            />
                                            {confirmDelete === plan.id && (
                                                <div className="mt-2 p-3.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl">
                                                    <p className="text-xs font-bold text-red-700 dark:text-red-300 mb-2">Delete this plan?</p>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleDelete(plan.id)}
                                                            className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-all">
                                                            Delete
                                                        </button>
                                                        <button onClick={() => setConfirmDelete(null)}
                                                            className="px-3 py-1.5 bg-white dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-white/10">
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ══ CATALOG VIEW ══════════════════════════════════════════════════════ */}
            {view === 'catalog' && (
                <div>
                    {/* Header row */}
                    <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                        <div>
                            <h3 className="text-base font-black text-slate-800 dark:text-white flex items-center gap-2">
                                <Library size={18} className="text-indigo-500" />
                                Admin-Created Subject List
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                These subjects are managed by the school admin. Use them to build grade plans.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <select className="px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-white font-medium"
                                value={catalogDept} onChange={e => setCatalogDept(e.target.value)}>
                                <option value="">All Departments</option>
                                {departments.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <div className="relative">
                                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    className="pl-8 pr-4 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 w-44"
                                    placeholder="Search subjects..."
                                    value={catalogSearch}
                                    onChange={e => setCatalogSearch(e.target.value)}
                                />
                            </div>
                            <button onClick={() => refetch()}
                                className="p-2 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl text-slate-400 hover:text-indigo-500 transition-colors">
                                <RefreshCw size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                        {[
                            { label: 'Total Subjects', value: subjects.length, icon: <BookOpen size={16} />, color: 'indigo' },
                            { label: 'Departments', value: departments.length, icon: <Tag size={16} />, color: 'fuchsia' },
                            { label: 'Plans Created', value: plans.length, icon: <Layers size={16} />, color: 'emerald' },
                            { label: 'Grade Plans', value: new Set(plans.map(p => p.grade_level)).size, icon: <GraduationCap size={16} />, color: 'amber' },
                        ].map(stat => (
                            <div key={stat.label} className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 shadow">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-2 bg-${stat.color}-50 dark:bg-${stat.color}-500/10 text-${stat.color}-600 dark:text-${stat.color}-400`}>
                                    {stat.icon}
                                </div>
                                <p className="text-xl font-black text-slate-800 dark:text-white">{stat.value}</p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Subject grid */}
                    {subjectsLoading ? (
                        <div className="flex items-center justify-center py-16 text-slate-400">
                            <RefreshCw size={28} className="animate-spin" />
                        </div>
                    ) : (
                        <>
                            {/* Grouped by department */}
                            {departments.filter(d => !catalogDept || d === catalogDept).map(dept => {
                                const deptSubjects = catalogFiltered.filter(s => s.department === dept);
                                if (deptSubjects.length === 0) return null;
                                return (
                                    <div key={dept} className="mb-7">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className={`text-xs font-black px-3 py-1 rounded-full border ${deptColor(dept)}`}>{dept}</span>
                                            <span className="text-xs text-slate-400">{deptSubjects.length} subject{deptSubjects.length !== 1 ? 's' : ''}</span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                            {deptSubjects.map(s => (
                                                <div key={s.id}
                                                    className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all">
                                                    <p className="font-bold text-slate-800 dark:text-white text-sm mb-2 leading-snug">{s.name}</p>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        {s.code && (
                                                            <span className="flex items-center gap-0.5 text-[10px] font-mono bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded">
                                                                <Hash size={9} />{s.code}
                                                            </span>
                                                        )}
                                                        {s.credit_hours && (
                                                            <span className="flex items-center gap-0.5 text-[10px] text-slate-400 bg-slate-50 dark:bg-white/5 px-2 py-0.5 rounded border border-slate-200 dark:border-white/5">
                                                                <Clock size={9} />{s.credit_hours} hr{s.credit_hours !== 1 ? 's' : ''}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                            {/* Subjects with no department */}
                            {(() => {
                                const noDept = catalogFiltered.filter(s => !s.department);
                                if (noDept.length === 0 || catalogDept) return null;
                                return (
                                    <div className="mb-7">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-xs font-black px-3 py-1 rounded-full border bg-slate-50 dark:bg-slate-700/40 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600">General</span>
                                            <span className="text-xs text-slate-400">{noDept.length} subject{noDept.length !== 1 ? 's' : ''}</span>
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                            {noDept.map(s => (
                                                <div key={s.id}
                                                    className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 hover:shadow-md transition-all">
                                                    <p className="font-bold text-slate-800 dark:text-white text-sm mb-1">{s.name}</p>
                                                    {s.code && <p className="text-[10px] font-mono text-slate-400">{s.code}</p>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                            {catalogFiltered.length === 0 && (
                                <div className="text-center py-16 text-slate-400">
                                    <BookOpen size={44} className="mx-auto mb-3 opacity-25" />
                                    <p className="text-sm font-medium">No subjects match. Try a different filter.</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
