import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2 } from 'lucide-react';

const ROUTE_MAP = {
    ADMIN: '/admin',
    PRINCIPAL: '/principal',
    DEPARTMENT_HEAD: '/department-head',
    TEACHER: '/teacher',
    LIBRARIAN: '/librarian',
    REGISTRAR: '/registrar',
    PARENT: '/parent',
    STUDENT: '/student',
};

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate(ROUTE_MAP[user.role] || '/admin', { replace: true });
        }
    }, [user, navigate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setIsLoading(true);
        try {
            const userInfo = await login(username, password);
            navigate(ROUTE_MAP[userInfo.role] || '/admin');
        } catch (err) {
            setErrorMsg('Invalid credentials. Please try again.');
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">

            {/* Animated Gradient Background */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-pink-600/10 rounded-full mix-blend-screen filter blur-[150px] animate-pulse" style={{ animationDelay: '4s' }}></div>

            {/* Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"></div>

            {/* Central Glass Card */}
            <div className="relative z-10 w-full max-w-[460px] mx-4">

                {/* Floating glow */}
                <div className="absolute -top-12 inset-x-0 flex justify-center pointer-events-none">
                    <div className="w-3/4 h-12 bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent blur-2xl"></div>
                </div>

                <div className="p-10 rounded-3xl bg-white/80 dark:bg-slate-900/60 backdrop-blur-2xl border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-[0_0_40px_rgba(0,0,0,0.5)]">

                    {/* School Branding Header */}
                    <div className="text-center mb-8">
                        <div className="mx-auto w-20 h-20 mb-5 rounded-2xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-0.5 shadow-lg shadow-indigo-500/30 transform hover:scale-105 hover:rotate-3 transition-all duration-500">
                            <div className="w-full h-full bg-white dark:bg-slate-950/80 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                                <span className="text-indigo-600 dark:text-white"><Building2 size={40} /></span>
                            </div>
                        </div>
                        <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-700 to-fuchsia-700 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight leading-tight">
                            Tana Hayk General<br />Secondary School
                        </h1>
                        <p className="mt-2 text-indigo-600 dark:text-amber-400/80 font-semibold text-xs tracking-widest uppercase">
                            Est. 1965 • Bahir Dar, Ethiopia
                        </p>
                        <p className="mt-1 text-slate-500 font-medium text-xs tracking-wide">Excellence in Education</p>
                    </div>

                    {/* Error Banner */}
                    {errorMsg && (
                        <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                            <span className="text-red-400 mt-0.5">⚠️</span>
                            <p className="text-sm text-red-300 font-medium">{errorMsg}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-1.5 focus-within:text-indigo-600 dark:focus-within:text-indigo-400 text-slate-500 dark:text-slate-400 transition-colors">
                            <label className="text-xs font-bold uppercase tracking-wider ml-1">Username</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                </div>
                                <input
                                    type="text" required
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium"
                                    placeholder="Enter username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5 focus-within:text-indigo-600 dark:focus-within:text-indigo-400 text-slate-500 dark:text-slate-400 transition-colors">
                            <label className="text-xs font-bold uppercase tracking-wider ml-1">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                </div>
                                <input
                                    type="password" required
                                    className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium tracking-wide"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={isLoading}
                            className="relative group w-full flex items-center justify-center py-4 mt-6 rounded-2xl font-bold text-white transition-all duration-300 overflow-hidden"
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] group-hover:bg-[position:right_center] transition-all duration-500"></div>
                            <span className="relative z-10 flex items-center gap-2 text-[15px] tracking-wide">
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        Authenticating...
                                    </>
                                ) : (
                                    <>
                                        Secure Login
                                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                    </>
                                )}
                            </span>
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <p className="text-center mt-5 text-slate-600 text-[10px] tracking-wider uppercase">
                    Tana Hayk School Management Platform — Bahir Dar, Ethiopia
                </p>
                <p className="text-center mt-2 text-slate-500 text-xs">
                    Contact the school administrator if you need an account.
                </p>
            </div>
        </div>
    );
}
