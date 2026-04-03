import React, { useState, useEffect } from 'react';
import { useFetchData, useCreateData, useDeleteData, useUpdateData } from '../../hooks/useApi';
import api from '../../api';
import { useLanguage } from '../../i18n';
import { Link } from 'react-router-dom';
import { Spinner, Empty, StatusMsg, sc, attBadge } from '../../components/Shared/StudentHelpers';

function StudentLibrary() {
    const { data: loans = [], isLoading: loadingL } = useFetchData(['loans'], '/library/loans/');
    const { data: books = [], isLoading: loadingB } = useFetchData(['books'], '/library/books/');
    const loading = loadingL || loadingB;
    const loanBadge = { BORROWED: 'bg-amber-500/20 text-amber-300', RETURNED: 'bg-emerald-500/20 text-emerald-300', OVERDUE: 'bg-red-500/20 text-red-300' };
    return (
        <div className="p-4 sm:p-8 lg:p-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-200 via-white to-purple-200 tracking-tight mb-2">Library</h2>
            {loading ? <Spinner /> :
                <>
                    {loans.length > 0 && (
                        <div className="mb-8">
                            <h3 className="text-lg font-bold text-white mb-4">My Loans</h3>
                            <div className="space-y-3">{loans.map(l => (
                                <div key={l.id} className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 flex justify-between items-center">
                                    <div><p className="text-white font-bold">{l.book_title}</p><p className="text-slate-500 text-xs">Due: {l.due_date}</p></div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${loanBadge[l.status] || ''}`}>{l.status}</span>
                                </div>
                            ))}</div>
                        </div>
                    )}
                    <h3 className="text-lg font-bold text-white mb-4">Available Books</h3>
                    {books.length === 0 ? <Empty icon="📚" msg="No books in library." /> :
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            {books.filter(b => b.available_copies > 0).slice(0, 12).map(b => (
                                <div key={b.id} className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-fuchsia-500/30 transition-all">
                                    <p className="text-white font-bold">{b.title}</p>
                                    <p className="text-fuchsia-400 text-xs font-bold mt-1">{b.author}</p>
                                    <span className="bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded-lg text-[10px] font-bold mt-2 inline-block">{b.available_copies} available</span>
                                </div>
                            ))}
                        </div>
                    }
                </>
            }
        </div>
    );
}

export default StudentLibrary;
