import React from 'react';

export const Spinner = () => (
    <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
);

export const Empty = ({ icon = '📭', msg = 'Nothing here yet.' }) => (
    <div className="flex flex-col items-center py-14 text-slate-500 dark:text-slate-400">
        <span className="text-5xl mb-3 opacity-50">{icon}</span>
        <p className="text-sm font-medium">{msg}</p>
    </div>
);

export const StatusMsg = ({ msg }) => msg ? (
    <div className={`mb-4 p-4 rounded-2xl text-sm font-bold shadow-sm border ${msg.includes('✅')
            ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/20'
            : 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/20'
        }`}>
        {msg}
    </div>
) : null;

export const Avatar = ({ name, i, className = "w-12 h-12 text-lg" }) => {
    const avatarBg = [
        'from-purple-500 to-indigo-600', 'from-emerald-400 to-teal-500',
        'from-amber-400 to-orange-500', 'from-pink-400 to-rose-500',
        'from-blue-400 to-cyan-500'
    ];
    return (
        <div className={`${className} flex-shrink-0 rounded-2xl bg-gradient-to-br ${avatarBg[i % avatarBg.length]} flex items-center justify-center text-white font-black shadow-inner`}>
            {(name || '?').charAt(0).toUpperCase()}
        </div>
    );
};
