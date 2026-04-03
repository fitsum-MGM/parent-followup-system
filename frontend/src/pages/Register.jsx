import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Users, Library, FileEdit, Building, Building2, Settings, School } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const ROLES = [
    { value: 'TEACHER', label: 'Teacher', icon: <Users size={28} />, color: 'from-blue-600 to-indigo-700', desc: 'Manage classes, grades, attendance' },
    { value: 'LIBRARIAN', label: 'Librarian', icon: <Library size={28} />, color: 'from-rose-600 to-pink-700', desc: 'Manage books and loans' },
    { value: 'REGISTRAR', label: 'Registrar', icon: <FileEdit size={28} />, color: 'from-fuchsia-600 to-pink-700', desc: 'Enroll students and parents' },
    { value: 'DEPARTMENT_HEAD', label: 'Department Head', icon: <Building size={28} />, color: 'from-cyan-600 to-blue-700', desc: 'Oversee department staff & curriculum' },
    { value: 'PRINCIPAL', label: 'Principal', icon: <Building2 size={28} />, color: 'from-amber-600 to-orange-700', desc: 'Full school oversight' },
    { value: 'ADMIN', label: 'Admin', icon: <Settings size={28} />, color: 'from-slate-600 to-gray-700', desc: 'System-wide administration' },
];

export default function Register() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [step, setStep] = useState(1); // 1 = select role, 2 = fill form
    const [role, setRole] = useState('');
    const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '', first_name: '', last_name: '', phone_number: '', department: '', parent_id: '', grade_level: '' });
    const [parents, setParents] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (user) navigate('/', { replace: true });
        // Fetch parents for the dropdown if registering a student
        axios.get(`${API}/users/parents/`).then(res => setParents(res.data)).catch(console.error);
    }, [user, navigate]);

    const selectedRole = ROLES.find(r => r.value === role);

    const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async e => {
        e.preventDefault();
        setError('');
        if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
        if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
        setLoading(true);
        try {
            const payload = { ...form, role };
            delete payload.confirmPassword;
            await axios.post(`${API}/users/register/`, payload);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            const errData = err.response?.data;
            if (errData) {
                const msg = Object.entries(errData).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join('\n');
                setError(msg);
            } else {
                setError('Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="text-center">
                    <div className="text-7xl mb-6">✅</div>
                    <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-3">Account Created!</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">Redirecting you to login…</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 font-sans overflow-hidden flex items-start justify-center pt-10 pb-20">
            {/* Background */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none" />

            <div className="relative z-10 w-full max-w-3xl mx-4">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="mx-auto w-16 h-16 mb-4 rounded-2xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-0.5 shadow-lg shadow-indigo-500/30">
                        <div className="w-full h-full bg-white dark:bg-slate-950 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-white"><School size={32} /></div>
                    </div>
                    <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Create an Account</h1>
                    <p className="text-slate-500 mt-1 text-sm">Tana Hayk General Secondary School</p>

                    {/* Steps */}
                    <div className="flex items-center justify-center gap-3 mt-4">
                        {[1, 2].map(s => (
                            <div key={s} className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border-2 transition-all ${step >= s ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-600'}`}>{s}</div>
                                <span className={`text-xs font-bold uppercase tracking-wider ${step >= s ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-600'}`}>{s === 1 ? 'Select Role' : 'Your Info'}</span>
                                {s < 2 && <div className="w-8 h-px bg-slate-300 dark:bg-slate-700 mx-1" />}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/60 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-3xl p-8 shadow-xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]">

                    {/* STEP 1 — Role Picker */}
                    {step === 1 && (
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-800 dark:text-white mb-5 text-center">Who are you registering as?</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mb-6">
                                {ROLES.map(r => (
                                    <button key={r.value} onClick={() => setRole(r.value)}
                                        className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:scale-105 focus:outline-none ${role === r.value ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'}`}>
                                        <span className="flex items-center text-indigo-500 dark:text-white mb-3">{r.icon}</span>
                                        <span className="text-sm font-extrabold text-slate-800 dark:text-white block">{r.label}</span>
                                        <span className="text-xs text-slate-500 mt-0.5 block leading-tight">{r.desc}</span>
                                        {role === r.value && (
                                            <div className="absolute top-2 right-2 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                            <button onClick={() => { if (!role) { setError('Please select a role first.'); return; } setError(''); setStep(2); }}
                                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm tracking-wide hover:opacity-90 transition-opacity">
                                Continue →
                            </button>
                            {error && <p className="text-red-500 dark:text-red-400 text-sm font-medium text-center mt-3">{error}</p>}
                        </div>
                    )}

                    {/* STEP 2 — User Info Form */}
                    {step === 2 && (
                        <form onSubmit={handleSubmit}>
                            {/* Selected Role Badge */}
                            <div className="flex items-center justify-between mb-6">
                                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${selectedRole?.color} bg-opacity-20`}>
                                    <span className="text-xl flex items-center text-white">{selectedRole?.icon}</span>
                                    <span className="text-white font-black text-sm">{selectedRole?.label}</span>
                                </div>
                                <button type="button" onClick={() => { setStep(1); setError(''); }}
                                    className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors">← Change Role</button>
                            </div>

                            {error && (
                                <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20">
                                    <p className="text-sm text-red-600 dark:text-red-300 font-medium whitespace-pre-line">{error}</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {[
                                    { name: 'first_name', label: 'First Name', type: 'text', required: true },
                                    { name: 'last_name', label: 'Last Name', type: 'text', required: true },
                                    { name: 'username', label: 'Username', type: 'text', required: true, colSpan: false },
                                    { name: 'email', label: 'Email', type: 'email', required: false },
                                    { name: 'phone_number', label: 'Phone Number', type: 'tel', required: false },
                                    ...(role === 'DEPARTMENT_HEAD' ? [{ name: 'department', label: 'Department Name', type: 'text', required: true }] : []),
                                    { name: 'password', label: 'Password', type: 'password', required: true },
                                    { name: 'confirmPassword', label: 'Confirm Password', type: 'password', required: true },
                                ].map(field => (
                                    <div key={field.name} className={field.colSpan === false ? '' : ''}>
                                        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">{field.label}{field.required && ' *'}</label>
                                        <input
                                            type={field.type}
                                            name={field.name}
                                            value={form[field.name] || ''}
                                            onChange={handleChange}
                                            required={field.required}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-sm font-medium"
                                            placeholder={field.label}
                                        />
                                    </div>
                                ))}
                            </div>

                            <button type="submit" disabled={loading}
                                className="w-full mt-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-sm tracking-wide hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2">
                                {loading ? (
                                    <><svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Creating Account…</>
                                ) : `Create ${selectedRole?.label} Account`}
                            </button>
                        </form>
                    )}
                </div>

                <p className="text-center mt-5 text-slate-500 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-500 dark:hover:text-indigo-300 transition-colors">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
