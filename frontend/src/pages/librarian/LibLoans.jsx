import React, { useState, useMemo } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/LibrarianHelpers';
import { BookUp, Search, RefreshCw, AlertCircle, Clock, Plus, CheckCircle2, ArrowDownToLine, Users } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../api';

function LibLoans() {
    const queryClient = useQueryClient();
    const { data: loans = [], isLoading, refetch } = useFetchData(['loans'], '/library/loans/');
    const { data: books = [] } = useFetchData(['books'], '/library/books/');
    const { data: students = [] } = useFetchData(['students'], '/students/');
    const { mutate: issueLoan } = useCreateData('/library/loans/', ['loans', 'books']);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [msg, setMsg] = useState('');
    const [returning, setReturning] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ book: '', student: '', due_date: '' });
    const [confirmReturn, setConfirmReturn] = useState(null);

    const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

    const handleReturn = async (loanId) => {
        setReturning(loanId);
        try {
            await api.patch(`/library/loans/${loanId}/return/`);
            showMsg('✅ Book returned successfully! Copies updated.');
            setConfirmReturn(null);
            // Invalidate both loans and books so UI updates everywhere
            await queryClient.invalidateQueries({ queryKey: ['loans'] });
            await queryClient.invalidateQueries({ queryKey: ['books'] });
        } catch {
            showMsg('❌ Failed to process return.');
        }
        setReturning(null);
    };

    const handleIssueLoan = () => {
        if (!form.book || !form.student || !form.due_date) {
            return showMsg('❌ Please fill all fields: Book, Student, and Due Date.');
        }
        issueLoan(form, {
            onSuccess: () => {
                showMsg('✅ Book issued successfully!');
                setForm({ book: '', student: '', due_date: '' });
                setShowForm(false);
            },
            onError: (err) => showMsg(`❌ ${err.response?.data?.detail || 'Failed to issue book. Check available copies.'}`)
        });
    };

    const availableBooks = useMemo(() => books.filter(b => b.available_copies > 0), [books]);

    const filtered = useMemo(() => {
        return loans.filter(l => {
            const term = search.toLowerCase();
            const matchesSearch = search === '' ||
                (l.student_name && l.student_name.toLowerCase().includes(term)) ||
                (l.book_title && l.book_title.toLowerCase().includes(term));
            const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [loans, search, statusFilter]);

    const counts = useMemo(() => ({
        ALL: loans.length,
        BORROWED: loans.filter(l => l.status === 'BORROWED').length,
        RETURNED: loans.filter(l => l.status === 'RETURNED').length,
        OVERDUE: loans.filter(l => l.status === 'OVERDUE').length,
    }), [loans]);

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <BookUp className="text-amber-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Loans & Returns</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{counts.BORROWED} active loans · {counts.OVERDUE} overdue · {counts.RETURNED} returned</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => refetch()} className="p-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-500 hover:text-amber-600 transition-all shadow-sm" title="Refresh">
                        <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={() => setShowForm(!showForm)} className={`px-5 py-3 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg ${showForm ? 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300' : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:-translate-y-0.5 hover:shadow-xl shadow-amber-500/20'}`}>
                        <Plus size={16} /> Issue Book
                    </button>
                </div>
            </div>

            <StatusMsg msg={msg} />

            {/* Issue Loan Form */}
            {showForm && (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-amber-200 dark:border-amber-500/20 rounded-3xl p-6 sm:p-8 mb-8 shadow-xl animate-in slide-in-from-top">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
                        <ArrowDownToLine size={20} className="text-amber-500" /> Issue New Loan
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Book</label>
                            <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-amber-500/50 outline-none" value={form.book} onChange={e => setForm(p => ({ ...p, book: e.target.value }))}>
                                <option value="">Select a book</option>
                                {availableBooks.map(b => (
                                    <option key={b.id} value={b.id}>{b.title} — {b.author} ({b.available_copies} avail.)</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Student</label>
                            <select className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-amber-500/50 outline-none" value={form.student} onChange={e => setForm(p => ({ ...p, student: e.target.value }))}>
                                <option value="">Select student</option>
                                {students.map(s => (
                                    <option key={s.id} value={s.id}>{s.user_details?.first_name} {s.user_details?.last_name} — {s.grade_level}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 ml-1">Due Date</label>
                            <input type="date" className="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-slate-800 dark:text-white font-medium focus:ring-2 focus:ring-amber-500/50 outline-none" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
                        </div>
                        <button onClick={handleIssueLoan} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl py-3 font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-2 h-[50px]">
                            <CheckCircle2 size={18} /> Issue
                        </button>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-sm"
                        placeholder="Search by student name or book title..."
                        value={search} onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {['ALL', 'BORROWED', 'RETURNED', 'OVERDUE'].map(stat => (
                        <button
                            key={stat}
                            onClick={() => setStatusFilter(stat)}
                            className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border ${statusFilter === stat
                                ? stat === 'BORROWED' ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/30 shadow-md shadow-amber-500/10' :
                                    stat === 'RETURNED' ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30 shadow-md shadow-emerald-500/10' :
                                        stat === 'OVERDUE' ? 'bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/30 shadow-md shadow-red-500/10' :
                                            'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-700 dark:border-slate-200 shadow-xl'
                                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5'
                                }`}
                        >
                            {stat} <span className="opacity-60 ml-1">({counts[stat]})</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            {isLoading ? <Spinner /> : filtered.length === 0 ? (
                <Empty msg={`No ${statusFilter !== 'ALL' ? statusFilter.toLowerCase() : ''} loans found.`} icon="📭" />
            ) : (
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-200 dark:border-white/10 shadow-xl overflow-hidden overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-white/5 border-b border-slate-200 dark:border-white/5">
                                {['Student', 'Book Title', 'Borrowed', 'Due Date', 'Returned', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="p-5 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {filtered.map(l => (
                                <tr key={l.id} className={`hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${l.status === 'BORROWED' && isOverdue(l.due_date) ? 'bg-red-50/50 dark:bg-red-500/5' : ''}`}>
                                    <td className="p-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-black">
                                                {(l.student_name || 'S')[0]}
                                            </div>
                                            <span className="font-extrabold text-slate-800 dark:text-white">{l.student_name || `Student #${l.student}`}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="font-semibold text-slate-600 dark:text-slate-300">{l.book_title || `Book #${l.book}`}</span>
                                    </td>
                                    <td className="p-5 text-sm text-slate-500 dark:text-slate-400">
                                        <div className="flex items-center gap-1.5"><Clock size={13} /> {l.borrow_date}</div>
                                    </td>
                                    <td className={`p-5 text-sm font-semibold ${l.status === 'BORROWED' && isOverdue(l.due_date) ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'}`}>
                                        {l.due_date}
                                        {l.status === 'BORROWED' && isOverdue(l.due_date) && (
                                            <span className="block text-[10px] text-red-500 font-bold mt-0.5">⚠ OVERDUE</span>
                                        )}
                                    </td>
                                    <td className="p-5 text-sm text-slate-500 dark:text-slate-400">
                                        {l.return_date || '—'}
                                    </td>
                                    <td className="p-5">
                                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 w-max ${l.status === 'RETURNED' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' :
                                            l.status === 'OVERDUE' ? 'bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-500/20' :
                                                'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20'
                                            }`}>
                                            {l.status === 'RETURNED' ? <CheckCircle2 size={12} /> : l.status === 'OVERDUE' ? <AlertCircle size={12} /> : <Clock size={12} />}
                                            {l.status}
                                        </span>
                                    </td>
                                    <td className="p-5">
                                        {l.status !== 'RETURNED' && (
                                            confirmReturn === l.id ? (
                                                <div className="flex gap-1.5">
                                                    <button
                                                        onClick={() => handleReturn(l.id)}
                                                        disabled={returning === l.id}
                                                        className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all disabled:opacity-50 flex items-center gap-1"
                                                    >
                                                        {returning === l.id ? <RefreshCw size={12} className="animate-spin" /> : <CheckCircle2 size={12} />} Confirm
                                                    </button>
                                                    <button onClick={() => setConfirmReturn(null)} className="px-3 py-2 bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-lg text-[10px] font-bold">Cancel</button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setConfirmReturn(l.id)}
                                                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                                                >
                                                    <BookUp size={14} /> Return
                                                </button>
                                            )
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default LibLoans;
