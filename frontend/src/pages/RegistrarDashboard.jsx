import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { useFetchData } from '../hooks/useApi';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
    GraduationCap, Users, UserPlus, UserCheck, Search,
    ChevronDown, Users2, Hash, RefreshCw, AlertCircle, CheckCircle2, BookMarked
} from 'lucide-react';
import { useLanguage } from '../i18n';
import UserProfile from './shared/UserProfile';
import RegistrarSubjectPlan from './registrar/RegistrarSubjectPlan';

// ── ID Generation helpers ────────────────────────────────────────────────────
const CURRENT_YEAR = new Date().getFullYear();
const SCHOOL_PREFIX = 'TH'; // Tana Hayk

/**
 * Generate a student ID: TH-{YEAR}-{F}{L}{NNN}
 * e.g. TH-2026-AG001  (Abebe Girma, 1st student with those initials this year)
 */
function generateStudentId(firstName, lastName, allStudentIds) {
    const f = (firstName?.[0] || 'X').toUpperCase().replace(/[^A-Z]/g, 'X');
    const l = (lastName?.[0] || 'X').toUpperCase().replace(/[^A-Z]/g, 'X');
    const prefix = `${SCHOOL_PREFIX}-${CURRENT_YEAR}-${f}${l}`;

    // Count existing IDs with same prefix to determine next sequence number
    const existing = (allStudentIds || []).filter(id => id && id.startsWith(prefix));
    const nextNum = existing.length + 1;
    return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

function RegistrarDashboard() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const activeTab = location.pathname.includes('subject-plans') ? 'subjects' : 'enroll';

    // ── Data Fetching ──────────────────────────────────────────────────────
    const [parentMode, setParentMode] = useState('new');
    const [selectedParent, setSelectedParent] = useState(null);
    const [parentSearch, setParentSearch] = useState('');
    const [showParentDropdown, setShowParentDropdown] = useState(false);

    const { data: parentList = [] } = useFetchData(['parents'], '/users/parents/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: allUsers = [], refetch: refetchStudents } = useFetchData(['students-all'], '/users/list/');
    const { data: studentRecords = [] } = useFetchData(['student-records'], '/students/');
    const allStudents = useMemo(() => allUsers.filter(u => u.role === 'STUDENT'), [allUsers]);
    const allStudentIds = useMemo(() => studentRecords.map(s => s.student_id_number).filter(Boolean), [studentRecords]);

    const filteredParents = useMemo(() => {
        if (!parentSearch) return parentList;
        const q = parentSearch.toLowerCase();
        return parentList.filter(p =>
            `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
            (p.phone_number || '').includes(q)
        );
    }, [parentList, parentSearch]);

    // ── Form State ─────────────────────────────────────────────────────────
    const emptyForm = {
        student_first_name: '', student_last_name: '', student_username: '',
        student_password: '', grade_level: 'Grade 9', gender: '', date_of_birth: '',
        assigned_class: '', student_id_number: '',
        parent_first_name: '', parent_last_name: '', parent_username: '',
        parent_password: '', parent_phone: '', parent_email: ''
    };
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [idManuallyEdited, setIdManuallyEdited] = useState(false);

    // ── Auto-generate ID when name changes ────────────────────────────────
    useEffect(() => {
        if (idManuallyEdited) return; // respect manual edits
        if (form.student_first_name || form.student_last_name) {
            const generatedId = generateStudentId(
                form.student_first_name,
                form.student_last_name,
                allStudentIds
            );
            setForm(prev => ({ ...prev, student_id_number: generatedId }));
        }
    }, [form.student_first_name, form.student_last_name, allStudentIds, idManuallyEdited]);

    // ── Find Student by ID ─────────────────────────────────────────────────
    const [findId, setFindId] = useState('');
    const [foundStudent, setFoundStudent] = useState(null); // {found: true/false, data: {}}
    const [finding, setFinding] = useState(false);

    const handleFindById = async () => {
        if (!findId.trim()) return;
        setFinding(true);
        setFoundStudent(null);
        try {
            // Search in the student records (from /students/ API which has student_id_number)
            const match = studentRecords.find(s =>
                s.student_id_number === findId.trim()
            );
            if (match) {
                setFoundStudent({ found: true, data: match });
            } else {
                // Try API direct lookup as fallback
                const res = await api.get('/students/');
                const found = (res.data || []).find(s => s.student_id_number === findId.trim());
                setFoundStudent({ found: !!found, data: found || null });
            }
        } catch {
            setFoundStudent({ found: false, data: null });
        } finally {
            setFinding(false);
        }
    };

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const handleIdChange = e => {
        setIdManuallyEdited(true);
        setForm({ ...form, student_id_number: e.target.value });
    };

    const resetId = () => {
        setIdManuallyEdited(false);
        const generatedId = generateStudentId(form.student_first_name, form.student_last_name, allStudentIds);
        setForm(prev => ({ ...prev, student_id_number: generatedId }));
    };

    // ── Classroom filtering by grade ───────────────────────────────────────
    const filteredClassrooms = useMemo(() => {
        return classrooms.filter(c =>
            !form.grade_level || c.grade_level === form.grade_level
        );
    }, [classrooms, form.grade_level]);

    const displayClassrooms = filteredClassrooms.length > 0 ? filteredClassrooms : classrooms;

    // ── Submit ─────────────────────────────────────────────────────────────
    const handleSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setMsg({ type: '', text: '' });

        // Check if this ID already exists
        const idExists = allStudentIds.includes(form.student_id_number);
        if (idExists) {
            setMsg({ type: 'error', text: `❌ Student ID "${form.student_id_number}" is already assigned. Please use a different ID.` });
            setLoading(false);
            return;
        }

        const payload = {
            student_first_name: form.student_first_name,
            student_last_name: form.student_last_name,
            student_username: form.student_username,
            student_password: form.student_password,
            grade_level: form.grade_level,
            gender: form.gender,
            date_of_birth: form.date_of_birth,
            assigned_class: form.assigned_class,
            student_id_number: form.student_id_number,
        };

        if (parentMode === 'existing') {
            if (!selectedParent) {
                setMsg({ type: 'error', text: 'Please select an existing parent.' });
                setLoading(false);
                return;
            }
            payload.existing_parent_id = selectedParent.id;
        } else {
            payload.parent_first_name = form.parent_first_name;
            payload.parent_last_name = form.parent_last_name;
            payload.parent_username = form.parent_username;
            payload.parent_password = form.parent_password;
            payload.parent_phone = form.parent_phone;
            payload.parent_email = form.parent_email;
        }

        try {
            const res = await api.post('/users/enroll-student/', payload);
            setMsg({ type: 'success', text: `✅ ${res.data?.detail || 'Enrolled successfully!'} (ID: ${form.student_id_number})` });
            setForm(emptyForm);
            setSelectedParent(null);
            setParentSearch('');
            setIdManuallyEdited(false);
            refetchStudents();
        } catch (err) {
            const msgText = err.response?.data?.detail || JSON.stringify(err.response?.data) || 'Failed to enroll student';
            setMsg({ type: 'error', text: msgText });
        } finally {
            setLoading(false);
        }
    };

    const inputClass = "w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all text-sm";
    const labelClass = "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5";

    return (
        <Routes>
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/subject-plans" element={<RegistrarSubjectPlan />} />
            <Route path="*" element={
                <div className="p-4 sm:p-8 lg:p-10 relative z-10 max-w-5xl mx-auto min-h-screen">

                    {/* Tab Navigation */}
                    <div className="flex gap-1 mb-8 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl w-fit">
                        <button
                            onClick={() => navigate('/registrar')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${activeTab === 'enroll'
                                ? 'bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white shadow-lg shadow-fuchsia-500/25'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'
                                }`}>
                            <GraduationCap size={14} /> Enrollment
                        </button>
                        <button
                            onClick={() => navigate('/registrar/subject-plans')}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${activeTab === 'subjects'
                                ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/25'
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'
                                }`}>
                            <BookMarked size={14} /> Subject Plans
                        </button>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-600 to-rose-600 dark:from-fuchsia-300 dark:via-pink-200 dark:to-rose-300 tracking-tight">
                            Enrollment Portal
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">ተማሪ ይመዝገቡ — Register a new student and link to a parent/guardian</p>
                    </div>

                    {/* ── FIND BY ID PANEL ── */}
                    <div className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 sm:p-6 mb-6 shadow-md">
                        <div className="flex items-center gap-2 mb-3">
                            <Hash size={16} className="text-indigo-500" />
                            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">Find Returning Student by ID</h3>
                            <span className="text-[10px] bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold border border-amber-200 dark:border-amber-500/20">
                                ቀደም ተማሪ ፈልግ
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <input
                                value={findId}
                                onChange={e => { setFindId(e.target.value); setFoundStudent(null); }}
                                onKeyDown={e => e.key === 'Enter' && handleFindById()}
                                placeholder="e.g. TH-2025-AG001"
                                className={`${inputClass} flex-1`}
                            />
                            <button
                                type="button"
                                onClick={handleFindById}
                                disabled={finding || !findId.trim()}
                                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold tracking-widest uppercase transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shadow-lg shadow-indigo-500/20"
                            >
                                {finding ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
                                Find
                            </button>
                        </div>

                        {/* Find result */}
                        {foundStudent !== null && (
                            <div className={`mt-3 p-3.5 rounded-xl border text-sm flex items-start gap-3 ${foundStudent.found
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                                : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                                }`}>
                                {foundStudent.found ? (
                                    <>
                                        <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="font-bold text-emerald-800 dark:text-emerald-300">Student Found — ተማሪ ተገኘ</p>
                                            <p className="text-emerald-700 dark:text-emerald-400 text-xs mt-0.5">
                                                <span className="font-bold">{foundStudent.data.first_name} {foundStudent.data.last_name}</span>
                                                {' · '}{foundStudent.data.student_profile?.grade_level || '—'}
                                                {' · ID: '}<span className="font-mono font-bold">{foundStudent.data.student_profile?.student_id_number}</span>
                                            </p>
                                            <p className="text-emerald-600/80 dark:text-emerald-500 text-xs mt-1">
                                                ⚡ This student's ID is permanent and <strong>cannot be changed</strong>. They can use this ID for all future years.
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle size={18} className="text-rose-500 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="font-bold text-rose-800 dark:text-rose-300">No student found with ID "<span className="font-mono">{findId}</span>"</p>
                                            <p className="text-rose-600 dark:text-rose-400 text-xs mt-0.5">This appears to be a new student. Please fill in the enrollment form below.</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Status Message */}
                    {msg.text && (
                        <div className={`mb-6 p-4 rounded-xl border font-semibold text-sm flex items-start gap-3 ${msg.type === 'success'
                            ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
                            }`}>
                            {msg.text}
                        </div>
                    )}

                    {/* ── ENROLLMENT FORM ── */}
                    <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-5 sm:p-8 rounded-3xl shadow-xl dark:shadow-2xl">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">

                            {/* ── STUDENT SECTION ── */}
                            <div>
                                <div className="flex items-center gap-3 mb-6 pb-3 border-b border-indigo-200 dark:border-indigo-500/30">
                                    <span className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                        <GraduationCap size={22} />
                                    </span>
                                    <h3 className="text-base font-black text-indigo-700 dark:text-indigo-300 uppercase tracking-widest">Student Info</h3>
                                </div>
                                <div className="space-y-4">

                                    {/* Name */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>{t('first_name')}</label>
                                            <input required name="student_first_name" value={form.student_first_name} onChange={handleChange}
                                                placeholder="e.g. Abebe" className={inputClass} />
                                        </div>
                                        <div>
                                            <label className={labelClass}>{t('last_name')} / Father</label>
                                            <input required name="student_last_name" value={form.student_last_name} onChange={handleChange}
                                                placeholder="e.g. Girma" className={inputClass} />
                                        </div>
                                    </div>

                                    {/* AUTO-GENERATED STUDENT ID */}
                                    <div>
                                        <label className={labelClass}>
                                            Student ID Number
                                            <span className="ml-2 text-[9px] text-fuchsia-600 dark:text-fuchsia-400 border border-fuchsia-300 dark:border-fuchsia-500/30 bg-fuchsia-50 dark:bg-fuchsia-500/10 px-1.5 py-0.5 rounded-full normal-case tracking-normal font-bold">
                                                AUTO — ቋሚ መለያ
                                            </span>
                                        </label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Hash size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fuchsia-500" />
                                                <input
                                                    name="student_id_number"
                                                    value={form.student_id_number}
                                                    onChange={handleIdChange}
                                                    placeholder={`TH-${CURRENT_YEAR}-AB001`}
                                                    className={`${inputClass} pl-9 font-mono tracking-wider ${idManuallyEdited ? 'border-amber-400 dark:border-amber-500' : 'border-fuchsia-300 dark:border-fuchsia-500/40'}`}
                                                />
                                            </div>
                                            {idManuallyEdited && (
                                                <button type="button" onClick={resetId}
                                                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-fuchsia-50 hover:text-fuchsia-600 dark:hover:bg-fuchsia-500/10 dark:hover:text-fuchsia-400 border border-slate-200 dark:border-white/10 text-xs font-bold transition-all whitespace-nowrap"
                                                    title="Reset to auto-generated ID">
                                                    <RefreshCw size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 inline-block"></span>
                                            Format: TH-{CURRENT_YEAR}-[initials][sequence] · This ID is <strong>permanent</strong> and never changes
                                        </p>
                                        {/* Duplicate check warning */}
                                        {form.student_id_number && allStudentIds.includes(form.student_id_number) && (
                                            <p className="mt-1.5 text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                                <AlertCircle size={12} /> This ID is already assigned to another student!
                                            </p>
                                        )}
                                    </div>

                                    {/* Username */}
                                    <div>
                                        <label className={labelClass}>{t('username')}</label>
                                        <input required name="student_username" value={form.student_username} onChange={handleChange}
                                            placeholder="e.g. abebe.girma" className={inputClass} />
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label className={labelClass}>Temporary Password</label>
                                        <input required type="password" name="student_password" value={form.student_password} onChange={handleChange}
                                            className={inputClass} />
                                    </div>

                                    {/* Grade Level */}
                                    <div>
                                        <label className={labelClass}>Grade Level</label>
                                        <select required name="grade_level" value={form.grade_level} onChange={handleChange} className={inputClass}>
                                            {['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Gender + DOB */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Gender — ፆታ</label>
                                            <select required name="gender" value={form.gender} onChange={handleChange} className={inputClass}>
                                                <option value="" disabled>Select Gender</option>
                                                <option value="M">Male — ወንድ</option>
                                                <option value="F">Female — ሴት</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className={labelClass}>Date of Birth — ቀን</label>
                                            <input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} className={inputClass} />
                                        </div>
                                    </div>

                                    {/* Assigned Class Dropdown */}
                                    <div>
                                        <label className={labelClass}>{t('assigned_class')} — ክፍል</label>
                                        <select name="assigned_class" value={form.assigned_class} onChange={handleChange} className={inputClass}>
                                            <option value="">— Select Class —</option>
                                            {displayClassrooms.map(c => {
                                                const remaining = (c.capacity || 0) - (c.student_count || 0);
                                                return (
                                                    <option key={c.id} value={c.name} disabled={remaining <= 0}>
                                                        {c.name} ({c.student_count || 0}/{c.capacity || '?'} ተማሪ{remaining > 0 ? ` · ${remaining} ቀሪ` : ' · Full ✗'})
                                                    </option>
                                                );
                                            })}
                                        </select>
                                        {/* Capacity bar */}
                                        {form.assigned_class && (() => {
                                            const cls = classrooms.find(c => c.name === form.assigned_class);
                                            if (!cls) return null;
                                            const remaining = (cls.capacity || 0) - (cls.student_count || 0);
                                            const pct = Math.min(100, Math.round(((cls.student_count || 0) / (cls.capacity || 1)) * 100));
                                            return (
                                                <div className="mt-2 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20">
                                                    <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-1.5">
                                                        <span className="flex items-center gap-1.5"><Users2 size={12} /> {cls.student_count || 0}/{cls.capacity} ተማሪ</span>
                                                        <span className={remaining <= 5 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}>
                                                            {remaining > 0 ? `${remaining} ቀሪ` : '⚠ Full'}
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-indigo-100 dark:bg-white/10 rounded-full overflow-hidden">
                                                        <div className={`h-full rounded-full transition-all ${pct >= 95 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                                            style={{ width: `${pct}%` }}></div>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>

                            {/* ── PARENT SECTION ── */}
                            <div>
                                <div className="flex items-center gap-3 mb-6 pb-3 border-b border-rose-200 dark:border-rose-500/30">
                                    <span className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400">
                                        <Users size={22} />
                                    </span>
                                    <h3 className="text-base font-black text-rose-700 dark:text-rose-300 uppercase tracking-widest">Parent Info</h3>
                                </div>

                                {/* Toggle */}
                                <div className="flex gap-1 mb-6 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl">
                                    <button type="button" onClick={() => { setParentMode('new'); setSelectedParent(null); }}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${parentMode === 'new'
                                            ? 'bg-gradient-to-r from-rose-600 to-fuchsia-600 text-white shadow-lg shadow-rose-500/25'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'}`}>
                                        <UserPlus size={14} /> New Parent
                                    </button>
                                    <button type="button" onClick={() => setParentMode('existing')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${parentMode === 'existing'
                                            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/25'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white'}`}>
                                        <UserCheck size={14} /> Existing Parent
                                    </button>
                                </div>

                                {parentMode === 'existing' ? (
                                    <div className="space-y-4">
                                        <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-white/5 p-3 rounded-xl border border-slate-200 dark:border-white/5">
                                            ✦ This parent already has a child enrolled. Search them to link this new student.
                                        </p>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                            <input
                                                type="text"
                                                placeholder="Search parent by name or phone..."
                                                value={parentSearch}
                                                onChange={e => { setParentSearch(e.target.value); setShowParentDropdown(true); }}
                                                onFocus={() => setShowParentDropdown(true)}
                                                className={`${inputClass} pl-10 pr-8`}
                                            />
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />

                                            {showParentDropdown && (
                                                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-52 overflow-y-auto">
                                                    {filteredParents.length === 0
                                                        ? <div className="p-4 text-sm text-slate-400 text-center">No parents found</div>
                                                        : filteredParents.map(p => (
                                                            <button key={p.id} type="button"
                                                                onClick={() => { setSelectedParent(p); setParentSearch(`${p.first_name} ${p.last_name}`); setShowParentDropdown(false); }}
                                                                className={`w-full text-left p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-between ${selectedParent?.id === p.id ? 'bg-emerald-50 dark:bg-emerald-500/10' : ''}`}>
                                                                <div>
                                                                    <span className="font-bold text-slate-800 dark:text-white text-sm">{p.first_name} {p.last_name}</span>
                                                                    {p.phone_number && <span className="ml-2 text-xs text-slate-400">{p.phone_number}</span>}
                                                                </div>
                                                                {selectedParent?.id === p.id && <UserCheck size={16} className="text-emerald-500" />}
                                                            </button>
                                                        ))
                                                    }
                                                </div>
                                            )}
                                        </div>

                                        {selectedParent && (
                                            <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-300 font-bold text-sm">
                                                    {selectedParent.first_name?.[0]}{selectedParent.last_name?.[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 dark:text-white text-sm">{selectedParent.first_name} {selectedParent.last_name}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{selectedParent.phone_number || 'No phone'} · ID #{selectedParent.id}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelClass}>{t('first_name')}</label>
                                                <input required name="parent_first_name" value={form.parent_first_name} onChange={handleChange} className={inputClass} />
                                            </div>
                                            <div>
                                                <label className={labelClass}>{t('last_name')}</label>
                                                <input required name="parent_last_name" value={form.parent_last_name} onChange={handleChange} className={inputClass} />
                                            </div>
                                        </div>
                                        <div>
                                            <label className={labelClass}>{t('phone')} Number</label>
                                            <input required name="parent_phone" value={form.parent_phone} onChange={handleChange} className={inputClass} />
                                        </div>
                                        <div>
                                            <label className={labelClass}>{t('email')} (Optional)</label>
                                            <input type="email" name="parent_email" value={form.parent_email} onChange={handleChange} className={inputClass} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelClass}>{t('username')}</label>
                                                <input required name="parent_username" value={form.parent_username} onChange={handleChange} className={inputClass} />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Temp Password</label>
                                                <input required type="password" name="parent_password" value={form.parent_password} onChange={handleChange} className={inputClass} />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/10">
                            {form.student_id_number && (
                                <div className="mb-4 p-3 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-500/10 border border-fuchsia-200 dark:border-fuchsia-500/20 flex items-center gap-3">
                                    <Hash size={16} className="text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />
                                    <div>
                                        <span className="text-xs font-bold text-fuchsia-800 dark:text-fuchsia-300 uppercase tracking-widest">Student will be assigned ID: </span>
                                        <span className="font-mono font-black text-fuchsia-700 dark:text-fuchsia-200 text-sm ml-1">{form.student_id_number}</span>
                                        <span className="ml-2 text-[10px] text-fuchsia-600/70 dark:text-fuchsia-400/70">— ቋሚ, will not change</span>
                                    </div>
                                </div>
                            )}
                            <button type="submit" disabled={loading || allStudentIds.includes(form.student_id_number)}
                                className="w-full py-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-rose-600 text-white font-black tracking-widest text-sm hover:opacity-90 active:scale-[0.99] transition-all flex justify-center items-center gap-3 shadow-lg shadow-rose-500/30 disabled:opacity-50 disabled:cursor-not-allowed">
                                {loading
                                    ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> ENROLLING...</>
                                    : <><GraduationCap size={18} /> {parentMode === 'existing' ? 'ENROLL & LINK TO PARENT' : 'ENROLL STUDENT & NEW PARENT'}</>
                                }
                            </button>
                        </div>
                    </form>
                </div>
            } />
        </Routes>
    );
}

export default RegistrarDashboard;
