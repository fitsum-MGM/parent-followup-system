import React from 'react';

export const roleColors = {
    ADMIN: 'bg-red-100 text-red-700   border-red-200',
    TEACHER: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    PARENT: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    STUDENT: 'bg-blue-100 text-blue-700 border-blue-200',
};
export const avatarBg = ['bg-indigo-600', 'bg-purple-600', 'bg-emerald-600', 'bg-rose-600', 'bg-amber-600'];
export const Avatar = ({ name, i = 0 }) => (
    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${avatarBg[i % avatarBg.length]}`}>
        {(name?.[0] || '?').toUpperCase()}
    </div>
);
export const Spinner = () => <div className="flex items-center justify-center py-16"><div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
export const Empty = ({ icon = '📭', msg = 'No data found.' }) => (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <span className="text-5xl mb-4">{icon}</span><p className="text-sm">{msg}</p>
    </div>
);
export const StatusMsg = ({ msg }) => msg ? (
    <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${msg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>
) : null;
export const scoreColor = n => n >= 90 ? 'bg-emerald-100 text-emerald-700' : n >= 75 ? 'bg-blue-100 text-blue-700' : n >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700';
export const attBadge = { PRESENT: 'bg-emerald-100 text-emerald-700', ABSENT: 'bg-red-100 text-red-700', LATE: 'bg-amber-100 text-amber-700' };