import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useFetchData, useUpdateData, useCreateData } from '../../hooks/useApi';
import { useLanguage } from '../../i18n';
import { User, Mail, Phone, Building, FileText, Lock, Shield, CheckCircle2, AlertCircle, Save, Loader2 } from 'lucide-react';
import { StatusMsg } from '../../components/Shared/AdminHelpers';

export default function UserProfile() {
    const { t } = useLanguage();
    const { user: authUser, login } = useAuth(); // Need login to refresh the token context if name changes

    // Fetch fresh profile data
    const { data: profile, isLoading } = useFetchData(['profile'], '/users/profile/');
    const updateProfile = useUpdateData(['profile'], '/users/profile/');

    const changePassword = useCreateData('/users/change-password/');
    const changeUsername = useCreateData('/users/change-username/', ['profile']);

    // Form states
    const [infoForm, setInfoForm] = useState({
        first_name: '', last_name: '', email: '', phone_number: '', department: '', bio: ''
    });

    const [usernameForm, setUsernameForm] = useState({
        new_username: '', password: ''
    });

    const [securityForm, setSecurityForm] = useState({
        current_password: '', new_password: '', confirm_password: ''
    });

    const [infoStatus, setInfoStatus] = useState({ type: '', msg: '' });
    const [usernameStatus, setUsernameStatus] = useState({ type: '', msg: '' });
    const [securityStatus, setSecurityStatus] = useState({ type: '', msg: '' });

    // Populate form when data loads
    useEffect(() => {
        if (profile) {
            setInfoForm({
                first_name: profile.first_name || '',
                last_name: profile.last_name || '',
                email: profile.email || '',
                phone_number: profile.phone_number || '',
                department: profile.department || '',
                bio: profile.bio || ''
            });
        }
    }, [profile]);

    const handleInfoSubmit = async (e) => {
        e.preventDefault();
        setInfoStatus({ msg: '' });
        try {
            await updateProfile.mutateAsync(infoForm);
            setInfoStatus({ msg: '✅ Profile updated successfully!' });
        } catch (err) {
            setInfoStatus({ msg: err?.response?.data?.detail || 'Failed to update profile.' });
        }
    };

    const handleUsernameSubmit = async (e) => {
        e.preventDefault();
        setUsernameStatus({ msg: '' });
        try {
            await changeUsername.mutateAsync(usernameForm);
            setUsernameStatus({ msg: '✅ Username updated successfully!' });
            setUsernameForm({ new_username: '', password: '' });
        } catch (err) {
            setUsernameStatus({ msg: err?.response?.data?.new_username?.[0] || err?.response?.data?.password?.[0] || err?.response?.data?.detail || 'Failed to update username.' });
        }
    };

    const handleSecuritySubmit = async (e) => {
        e.preventDefault();
        setSecurityStatus({ msg: '' });

        if (securityForm.new_password.length < 6) {
            return setSecurityStatus({ msg: 'Password must be at least 6 characters long.' });
        }
        if (securityForm.new_password !== securityForm.confirm_password) {
            return setSecurityStatus({ msg: 'Passwords do not match.' });
        }

        try {
            await changePassword.mutateAsync({
                current_password: securityForm.current_password,
                new_password: securityForm.new_password
            });
            setSecurityStatus({ msg: '✅ Password changed successfully!' });
            setSecurityForm({ current_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            setSecurityStatus({ msg: err?.response?.data?.current_password?.[0] || 'Failed to change password.' });
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 lg:p-12 relative z-10 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-indigo-500/30">
                    {profile?.first_name?.[0] || profile?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-slate-800 to-fuchsia-500 dark:from-indigo-200 dark:via-white dark:to-fuchsia-200 tracking-tight">
                        My Profile
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your personal information and security.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Personal Info */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <User size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Personal Information</h3>
                        </div>

                        {infoStatus.msg && <StatusMsg msg={infoStatus.msg} />}

                        <form onSubmit={handleInfoSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <FormInput label="First Name" value={infoForm.first_name} onChange={e => setInfoForm({ ...infoForm, first_name: e.target.value })} />
                                <FormInput label="Last Name" value={infoForm.last_name} onChange={e => setInfoForm({ ...infoForm, last_name: e.target.value })} />
                            </div>
                            <FormInput label="Email Address" type="email" icon={<Mail size={16} />} value={infoForm.email} onChange={e => setInfoForm({ ...infoForm, email: e.target.value })} />
                            <FormInput label="Phone Number" icon={<Phone size={16} />} value={infoForm.phone_number} onChange={e => setInfoForm({ ...infoForm, phone_number: e.target.value })} />
                            <FormInput label="Department / Title" icon={<Building size={16} />} value={infoForm.department} onChange={e => setInfoForm({ ...infoForm, department: e.target.value })} />

                            <div className="space-y-1.5 pt-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 ml-1">Bio / Notes</label>
                                <textarea
                                    rows="4"
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium resize-none"
                                    placeholder="Tell us a bit about yourself..."
                                    value={infoForm.bio}
                                    onChange={e => setInfoForm({ ...infoForm, bio: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button type="submit" disabled={updateProfile.isPending} className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 transition-all text-sm disabled:opacity-50">
                                    {updateProfile.isPending ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right Column: Security & Role Details */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Read-only Account Info */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10"></div>
                        <div className="relative z-10">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Shield size={20} /> Account details</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center pb-3 border-b border-white/20">
                                    <span className="text-indigo-100 text-sm">Username</span>
                                    <span className="font-bold text-white bg-white/10 px-3 py-1 rounded-lg">@{profile?.username}</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-white/20">
                                    <span className="text-indigo-100 text-sm">Role Clearance</span>
                                    <span className="font-black tracking-wider uppercase text-xs px-3 py-1 rounded-lg bg-emerald-500/90 shadow-sm">{profile?.role}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-indigo-100 text-sm">Account ID</span>
                                    <span className="font-bold text-white/90">#{String(profile?.id).padStart(5, '0')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Change Username */}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <User size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Change Username</h3>
                        </div>

                        {usernameStatus.msg && <StatusMsg msg={usernameStatus.msg} />}

                        <form onSubmit={handleUsernameSubmit} className="space-y-5">
                            <FormInput label="New Username" icon={<User size={16} />} value={usernameForm.new_username} onChange={e => setUsernameForm({ ...usernameForm, new_username: e.target.value })} placeholder="New unique username" />
                            <FormInput label="Current Password" type="password" icon={<Lock size={16} />} value={usernameForm.password} onChange={e => setUsernameForm({ ...usernameForm, password: e.target.value })} placeholder="Verify with password" />

                            <div className="pt-2">
                                <button type="submit" disabled={changeUsername.isPending || !usernameForm.new_username || !usernameForm.password} className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/25 transition-all text-sm disabled:opacity-50">
                                    {changeUsername.isPending ? <Loader2 size={18} className="animate-spin" /> : 'Update Username'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Change Password */}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400">
                                <Lock size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Change Password</h3>
                        </div>

                        {securityStatus.msg && <StatusMsg msg={securityStatus.msg} />}

                        <form onSubmit={handleSecuritySubmit} className="space-y-5">
                            <FormInput label="Current Password" type="password" icon={<Lock size={16} />} value={securityForm.current_password} onChange={e => setSecurityForm({ ...securityForm, current_password: e.target.value })} placeholder="Current password" />
                            <FormInput label="New Password" type="password" icon={<Lock size={16} />} value={securityForm.new_password} onChange={e => setSecurityForm({ ...securityForm, new_password: e.target.value })} placeholder="Minimum 6 characters" />
                            <FormInput label="Confirm New Password" type="password" icon={<CheckCircle2 size={16} />} value={securityForm.confirm_password} onChange={e => setSecurityForm({ ...securityForm, confirm_password: e.target.value })} placeholder="Re-type new password" />

                            <div className="pt-2">
                                <button type="submit" disabled={changePassword.isPending || !securityForm.new_password} className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold bg-slate-800 dark:bg-white/10 hover:bg-slate-700 dark:hover:bg-white/20 text-white shadow-lg transition-all text-sm disabled:opacity-50">
                                    {changePassword.isPending ? <Loader2 size={18} className="animate-spin" /> : 'Update Password'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Helper Input Component
function FormInput({ label, type = "text", icon, value, onChange, placeholder }) {
    return (
        <div className="space-y-1.5 focus-within:text-indigo-600 dark:focus-within:text-indigo-400 text-slate-500 dark:text-slate-400 transition-colors">
            <label className="text-xs font-bold uppercase tracking-wider ml-1">{label}</label>
            <div className="relative">
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        {icon}
                    </div>
                )}
                <input
                    type={type}
                    className={`w-full ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium`}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                />
            </div>
        </div>
    );
}
