import React from 'react';
import { useFetchData } from '../../hooks/useApi';
import { Spinner } from '../../components/Shared/LibrarianHelpers';
import { BookMarked, BookUp, BookX, BookOpen, Activity, Library } from 'lucide-react';

function LibOverview() {
    const { data: profile = {}, isLoading: loadingP } = useFetchData(['profile'], '/users/profile/');
    const { data: books = [], isLoading: loadingB } = useFetchData(['books'], '/library/books/');
    const { data: loans = [], isLoading: loadingL } = useFetchData(['loans'], '/library/loans/');

    if (loadingP || loadingB || loadingL) return <Spinner />;

    const totalTitles = books.length;
    const totalCopies = books.reduce((sum, b) => sum + b.total_copies, 0);
    const availableCopies = books.reduce((sum, b) => sum + b.available_copies, 0);

    const activeLoans = loans.filter(l => l.status === 'BORROWED');
    const overdueLoans = loans.filter(l => l.status === 'OVERDUE');

    // Recent activity (latest 5 loans)
    const recentActivity = [...loans].sort((a, b) => new Date(b.borrow_date) - new Date(a.borrow_date)).slice(0, 5);

    return (
        <div>
            <div className="flex items-center gap-3 mb-8">
                <Library className="text-rose-500" size={32} />
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Library Overview</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">High-level snapshot of library resources and current activity.</p>
                </div>
            </div>

            {overdueLoans.length > 0 && (
                <div className="mb-6 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-4 flex items-center gap-4 shadow-sm animate-pulse">
                    <div className="p-2 bg-red-100 dark:bg-red-500/20 rounded-full text-red-600 dark:text-red-400">
                        <BookX size={24} />
                    </div>
                    <div>
                        <p className="text-red-800 dark:text-red-300 font-bold text-sm">Action Required: Overdue Materials</p>
                        <p className="text-red-600 dark:text-red-400 text-xs mt-0.5">There are {overdueLoans.length} active loan(s) currently marked as overdue. Please navigate to the Active Loans page to process follow-ups.</p>
                    </div>
                </div>
            )}

            {/* KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                {[
                    ['Total Titles', totalTitles, 'from-rose-500 to-pink-600', BookOpen],
                    ['Total Copies', totalCopies, 'from-violet-500 to-purple-600', BookMarked],
                    ['Available on Shelf', availableCopies, 'from-emerald-500 to-teal-600', BookUp],
                    ['Currently Borrowed', activeLoans.length, 'from-amber-500 to-orange-600', Activity],
                ].map(([label, value, color, Icon]) => (
                    <div key={label} className={`bg-gradient-to-br ${color} rounded-3xl p-6 shadow-xl relative overflow-hidden group`}>
                        <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                            <Icon size={100} />
                        </div>
                        <Icon size={24} className="text-white/80 mb-3" />
                        <p className="text-4xl font-black text-white relative z-10">{value}</p>
                        <p className="text-white/80 text-[11px] font-bold uppercase tracking-widest mt-2 relative z-10">{label}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Librarian Details */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Library size={20} className="text-rose-500" /> Administrative Info
                    </h3>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Head Librarian</span>
                            <span className="font-bold text-slate-800 dark:text-white">{profile.first_name} {profile.last_name}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">Contact Email</span>
                            <span className="font-bold text-slate-800 dark:text-white">{profile.email}</span>
                        </div>
                        <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                            <span className="text-sm font-bold text-slate-600 dark:text-slate-300">System Time</span>
                            <span className="font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/20 px-3 py-1 rounded-full text-xs">
                                {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                        <Activity size={20} className="text-violet-500" /> Recent Checkout Activity
                    </h3>
                    <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                        {recentActivity.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-10">
                                <Activity size={32} className="mb-3 opacity-50 text-slate-300" />
                                <p className="text-sm">No recent loans to display.</p>
                            </div>
                        ) : recentActivity.map(loan => (
                            <div key={loan.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">{loan.book_title || 'Unknown Book'}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Borrower: {loan.student_name}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${loan.status === 'RETURNED' ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400' :
                                        loan.status === 'OVERDUE' ? 'bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400' :
                                            'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400'
                                        }`}>
                                        {loan.status}
                                    </span>
                                    <p className="text-[10px] text-slate-400 mt-1 font-medium">{loan.borrow_date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.3); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.5); }
            `}</style>
        </div>
    );
}

export default LibOverview;
