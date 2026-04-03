import React, { useState } from 'react';
import { useCreateData } from '../../hooks/useApi';
import { StatusMsg } from '../../components/Shared/LibrarianHelpers';
import { PlusCircle, Book, Hash, User, ListTree, Layers, MapPin, Building, Calendar } from 'lucide-react';

const CATEGORIES = [
    'Science', 'Mathematics', 'Literature', 'History', 'Geography',
    'Biology', 'Chemistry', 'Physics', 'ICT', 'Civics',
    'English', 'Amharic', 'Fiction', 'Reference', 'Other'
];

function LibAddBook() {
    const { mutate: addBook, isPending } = useCreateData('/library/books/', ['books']);
    const [form, setForm] = useState({
        title: '', author: '', isbn: '', category: '', total_copies: 1,
        publisher: '', publish_year: '', shelf_location: ''
    });
    const [msg, setMsg] = useState('');

    const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 4000); };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = { ...form, available_copies: form.total_copies };
        // Remove empty optional fields
        if (!payload.isbn) delete payload.isbn;
        if (!payload.publisher) delete payload.publisher;
        if (!payload.publish_year) delete payload.publish_year;
        if (!payload.shelf_location) delete payload.shelf_location;

        addBook(payload, {
            onSuccess: () => {
                showMsg('✅ Book registered successfully to the catalog!');
                setForm({ title: '', author: '', isbn: '', category: '', total_copies: 1, publisher: '', publish_year: '', shelf_location: '' });
            },
            onError: (err) => showMsg(`❌ Registration failed: ${err.response?.data?.detail || err.response?.data?.isbn?.[0] || 'Please check entries'}`)
        });
    };

    const inputClass = "w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3.5 text-slate-900 dark:text-white focus:outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20 transition-all text-sm font-semibold placeholder-slate-400";

    return (
        <div className="max-w-5xl">
            <div className="flex items-center gap-3 mb-8">
                <PlusCircle className="text-emerald-500" size={32} />
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">Register New Book</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Add a new title and its inventory count to the school library database.</p>
                </div>
            </div>

            <StatusMsg msg={msg} />

            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 p-6 sm:p-10 rounded-3xl shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Column */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Title *</label>
                            <div className="relative">
                                <Book size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className={inputClass} placeholder="e.g. Introduction to Physics" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Author</label>
                            <div className="relative">
                                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className={inputClass} placeholder="e.g. John Doe" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Category</label>
                            <div className="relative">
                                <ListTree size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className={inputClass}>
                                    <option value="">Select Category</option>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Publisher</label>
                            <div className="relative">
                                <Building size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input value={form.publisher} onChange={e => setForm({ ...form, publisher: e.target.value })} className={inputClass} placeholder="e.g. Pearson Education" />
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">ISBN Number</label>
                            <div className="relative">
                                <Hash size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })} className={inputClass} placeholder="13-digit barcode number" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Publish Year</label>
                            <div className="relative">
                                <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input type="number" min="1900" max="2030" value={form.publish_year} onChange={e => setForm({ ...form, publish_year: e.target.value })} className={inputClass} placeholder="e.g. 2024" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Shelf Location</label>
                            <div className="relative">
                                <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input value={form.shelf_location} onChange={e => setForm({ ...form, shelf_location: e.target.value })} className={inputClass} placeholder="e.g. Shelf A3, Row 2" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 ml-1">Initial Inventory Count *</label>
                            <div className="relative">
                                <Layers size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input required type="number" min="1" value={form.total_copies} onChange={e => setForm({ ...form, total_copies: e.target.value })} className={inputClass} />
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium ml-1">
                                Total physical copies available for circulation.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-10 pt-8 border-t border-slate-200 dark:border-white/5 flex justify-end">
                    <button type="submit" disabled={isPending} className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black uppercase tracking-widest text-sm rounded-2xl transition-all shadow-xl shadow-emerald-500/20 hover:-translate-y-1 disabled:opacity-50 flex items-center justify-center gap-2">
                        {isPending ? <div className="w-5 h-5 border-2 border-white border-t-transparent flex items-center justify-center rounded-full animate-spin" /> : <><PlusCircle size={18} /> Complete Registration</>}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default LibAddBook;
