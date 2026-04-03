import React, { useState, useMemo } from 'react';
import { useFetchData, useDeleteData } from '../../hooks/useApi';
import { Spinner, Empty, StatusMsg } from '../../components/Shared/LibrarianHelpers';
import { BookOpen, Search, Filter, Trash2, Hash, Edit2 } from 'lucide-react';

function LibBooks() {
    const { data: books = [], isLoading, refetch } = useFetchData(['books'], '/library/books/');
    const { mutate: delBook, isPending: deleting } = useDeleteData(id => `/library/books/${id}/`, ['books']);

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [msg, setMsg] = useState('');

    const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

    const promptDelete = (id) => {
        if (window.confirm("Are you sure you want to remove this book?")) {
            delBook(id, {
                onSuccess: () => { showMsg('✅ Book deleted successfully'); refetch(); },
                onError: (err) => showMsg(`❌ Error: ${err.response?.data?.detail || 'Failed to delete book'}`)
            });
        }
    };

    const categories = useMemo(() => {
        const cats = new Set(books.map(b => b.category).filter(Boolean));
        return ['ALL', ...Array.from(cats)].sort();
    }, [books]);

    const filtered = useMemo(() => {
        return books.filter(b => {
            const matchesSearch = search === '' ||
                b.title.toLowerCase().includes(search.toLowerCase()) ||
                (b.author && b.author.toLowerCase().includes(search.toLowerCase())) ||
                (b.isbn && b.isbn.includes(search));

            const matchesCategory = categoryFilter === 'ALL' || b.category === categoryFilter;

            return matchesSearch && matchesCategory;
        });
    }, [books, search, categoryFilter]);

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <BookOpen className="text-violet-500" size={32} />
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Library Catalog</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage and view the {books.length} titles currently in the database.</p>
                    </div>
                </div>
            </div>

            <StatusMsg msg={msg} />

            <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500/50 shadow-sm"
                        placeholder="Search by title, author, or ISBN..."
                        value={search} onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400 flex-shrink-0 ml-2" />
                    <select
                        className="px-4 py-3 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-xl text-slate-800 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-violet-500/50 shadow-sm w-full sm:w-auto"
                        value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
                    >
                        {categories.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>)}
                    </select>
                </div>
            </div>

            {isLoading ? <Spinner /> : filtered.length === 0 ? (
                <Empty msg="No books found matching your criteria." icon="🔍" />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map(b => (
                        <div key={b.id} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-200 dark:border-white/10 shadow-xl hover:-translate-y-1 hover:shadow-2xl hover:border-violet-500/30 transition-all duration-300 group flex flex-col relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-transparent rounded-bl-full pointer-events-none -z-10 group-hover:from-violet-500/20 transition-colors"></div>

                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20 shadow-inner">
                                    <BookOpen size={24} />
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => promptDelete(b.id)} disabled={deleting} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors" title="Delete Book">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 mb-6">
                                <h3 className="font-black text-lg text-slate-800 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors tracking-tight line-clamp-2">{b.title}</h3>
                                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{b.author || 'Unknown Author'}</p>

                                <div className="flex flex-wrap gap-2 mt-3">
                                    {b.category && (
                                        <span className="px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-md">
                                            {b.category}
                                        </span>
                                    )}
                                    {b.isbn && (
                                        <span className="px-2.5 py-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 rounded-md flex items-center gap-1">
                                            <Hash size={10} /> {b.isbn}
                                        </span>
                                    )}
                                </div>
                                {(b.publisher || b.shelf_location) && (
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                                        {b.publisher && <span>📚 {b.publisher}{b.publish_year ? ` (${b.publish_year})` : ''}</span>}
                                        {b.shelf_location && <span>📍 {b.shelf_location}</span>}
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                                <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3 text-center border border-slate-100 dark:border-white/5">
                                    <p className="text-xl font-black text-slate-800 dark:text-white">{b.available_copies}</p>
                                    <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">Available</p>
                                </div>
                                <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3 text-center border border-slate-100 dark:border-white/5">
                                    <p className="text-xl font-black text-slate-800 dark:text-white">{b.total_copies}</p>
                                    <p className="text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mt-0.5">Total</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default LibBooks;
