import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useFetchData } from '../../hooks/useApi';
import api from '../../api';
import { useLocation } from 'react-router-dom';
import {
    MessageSquare, Send, Search, RefreshCw, User, Users,
    ChevronRight, Inbox, GraduationCap, AlertCircle, Check, X,
    Filter, ChevronDown
} from 'lucide-react';

/* ─── helpers ─── */
function timeAgo(dateStr) {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function Avatar({ name, size = 'md' }) {
    const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const colors = ['bg-amber-500', 'bg-orange-500', 'bg-rose-500', 'bg-purple-500', 'bg-teal-500', 'bg-blue-500'];
    const color = colors[initials.charCodeAt(0) % colors.length];
    const sz = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-sm';
    return (
        <div className={`${sz} ${color} rounded-full flex items-center justify-center font-black text-white flex-shrink-0`}>
            {initials}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════ */
export default function PrincipalMessages() {
    const { data: users = [], isLoading: usersLoading } = useFetchData(['users'], '/users/list/');
    const { data: messages = [], isLoading: msgLoading, refetch } = useFetchData(['messages'], '/communication/messages/');
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');

    /* ── Derived data ── */
    const parents = useMemo(() => users.filter(u => u.role === 'PARENT'), [users]);
    const students = useMemo(() => users.filter(u => u.role === 'STUDENT'), [users]);

    /* ── Map parent → their children ── */
    const parentChildren = useMemo(() => {
        const map = {};
        students.forEach(s => {
            const parentId = s.student_profile?.parent_id || s.parent_id;
            if (parentId) {
                if (!map[parentId]) map[parentId] = [];
                map[parentId].push(s);
            }
        });
        return map;
    }, [students]);

    /* ── COMPOSE state ── */
    const location = useLocation();
    const incoming = location.state || {};

    const [search, setSearch] = useState('');
    const [selectedParent, setSelectedParent] = useState(null);
    const [content, setContent] = useState('');
    const [sending, setSending] = useState(false);
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeThread, setActiveThread] = useState(null); // parent id for thread view

    // Pre-select parent when navigated from student list
    useEffect(() => {
        if (incoming.preSelectParentId && parents.length > 0) {
            const parent = parents.find(p => p.id === incoming.preSelectParentId);
            if (parent) {
                setSelectedParent(parent);
                setActiveThread(parent.id);
            }
            if (incoming.studentName && !content) {
                setContent(`Regarding ${incoming.studentName}: `);
            }
        }
    }, [incoming.preSelectParentId, incoming.studentName, parents]);

    const showStatus = (type, text) => { setStatusMsg({ type, text }); setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000); };

    /* ── Filtered parent list ── */
    const filteredParents = useMemo(() => {
        const q = search.toLowerCase();
        if (!q) return parents;
        return parents.filter(p => {
            const name = `${p.first_name} ${p.last_name}`.toLowerCase();
            const phone = (p.phone_number || '').toLowerCase();
            const childNames = (parentChildren[p.id] || []).map(c => `${c.first_name} ${c.last_name}`.toLowerCase()).join(' ');
            return name.includes(q) || phone.includes(q) || childNames.includes(q);
        });
    }, [parents, search, parentChildren]);

    /* ── Group messages by conversation partner ── */
    const myId = profile.id;
    const conversations = useMemo(() => {
        const convMap = {};
        messages.forEach(m => {
            const partnerId = m.sender === myId ? m.recipient : m.sender;
            const partnerName = m.sender === myId ? m.recipient_name : m.sender_name;
            if (!convMap[partnerId]) {
                convMap[partnerId] = { partnerId, partnerName, messages: [], lastTime: null };
            }
            convMap[partnerId].messages.push(m);
            if (!convMap[partnerId].lastTime || new Date(m.timestamp) > new Date(convMap[partnerId].lastTime)) {
                convMap[partnerId].lastTime = m.timestamp;
            }
        });
        return Object.values(convMap).sort((a, b) => new Date(b.lastTime) - new Date(a.lastTime));
    }, [messages, myId]);

    /* ── Active thread messages ── */
    const threadMessages = useMemo(() => {
        if (!activeThread) return [];
        const conv = conversations.find(c => c.partnerId === activeThread);
        return conv ? [...conv.messages].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)) : [];
    }, [conversations, activeThread]);

    /* ── Auto-scroll thread ── */
    const threadRef = useRef(null);
    useEffect(() => {
        if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }, [threadMessages]);

    /* ── SEND ── */
    const handleSend = async e => {
        e.preventDefault();
        if (!selectedParent || !content.trim()) return;
        setSending(true);
        try {
            await api.post('/communication/messages/', { recipient: selectedParent.id, content: content.trim() });
            showStatus('success', '✅ Message sent!');
            setContent('');
            refetch();
            // Switch to that thread
            setActiveThread(selectedParent.id);
        } catch (err) {
            showStatus('error', '❌ ' + (err.response?.data?.detail || 'Failed to send message.'));
        } finally {
            setSending(false);
        }
    };

    /* ── Reply in active thread ── */
    const [replyContent, setReplyContent] = useState('');
    const [replying, setReplying] = useState(false);

    const handleReply = async e => {
        e.preventDefault();
        if (!activeThread || !replyContent.trim()) return;
        setReplying(true);
        try {
            await api.post('/communication/messages/', { recipient: activeThread, content: replyContent.trim() });
            setReplyContent('');
            refetch();
        } catch (err) {
            showStatus('error', '❌ Failed to send reply.');
        } finally {
            setReplying(false);
        }
    };

    const activeConv = conversations.find(c => c.partnerId === activeThread);
    const activeParent = parents.find(p => p.id === activeThread);
    const activeParentChildren = activeThread ? (parentChildren[activeThread] || []) : [];

    /* ═════════════════════════════════ RENDER ═════════════════════════════════ */
    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl">

            {/* ── Page header ── */}
            <div className="flex items-center gap-3 mb-6">
                <MessageSquare className="text-amber-500" size={26} />
                <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-500 dark:from-amber-300 dark:to-orange-300 tracking-tight">
                        Parent Messages
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Communicate directly with parents about their children's progress
                    </p>
                </div>
            </div>

            {/* ── Status message ── */}
            {statusMsg.text && (
                <div className={`mb-4 p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2 ${statusMsg.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                    }`}>
                    {statusMsg.type === 'success' ? <Check size={15} /> : <AlertCircle size={15} />}
                    {statusMsg.text}
                </div>
            )}

            {/* Context banner when coming from student list */}
            {incoming.studentName && (
                <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-sm text-amber-600 dark:text-amber-400">
                    <span className="text-lg">👤</span>
                    <span>Messaging parent of <strong>{incoming.studentName}</strong>
                        {incoming.preSelectParentName && <> — <span className="text-amber-800 dark:text-amber-200">{incoming.preSelectParentName}</span></>}
                    </span>
                </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                {/* ── LEFT: Compose + Conversations ── */}
                <div className="xl:col-span-1 space-y-4">

                    {/* Compose Card */}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-5 shadow-xl">
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-white mb-4 flex items-center gap-2">
                            <Send size={13} className="text-amber-500" /> New Message to Parent
                        </h3>

                        <form onSubmit={handleSend} className="space-y-3">
                            {/* Parent selector */}
                            <div className="relative">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                                    Select Parent
                                </label>
                                <div className="relative">
                                    <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        className="w-full pl-8 pr-8 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                                        placeholder="Search by name, phone or student..."
                                        value={selectedParent ? `${selectedParent.first_name} ${selectedParent.last_name}` : search}
                                        onChange={e => { setSearch(e.target.value); setSelectedParent(null); setShowDropdown(true); }}
                                        onFocus={() => setShowDropdown(true)}
                                    />
                                    {selectedParent && (
                                        <button type="button" onClick={() => { setSelectedParent(null); setSearch(''); }}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                            <X size={13} />
                                        </button>
                                    )}
                                </div>

                                {/* Dropdown */}
                                {showDropdown && !selectedParent && (
                                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-56 overflow-y-auto">
                                        {filteredParents.length === 0 ? (
                                            <div className="p-4 text-xs text-center text-slate-400">No parents found</div>
                                        ) : filteredParents.map(p => {
                                            const children = parentChildren[p.id] || [];
                                            return (
                                                <button key={p.id} type="button"
                                                    onClick={() => { setSelectedParent(p); setSearch(''); setShowDropdown(false); }}
                                                    className="w-full text-left p-3 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors border-b border-slate-100 dark:border-white/5 last:border-0">
                                                    <div className="flex items-center gap-2.5">
                                                        <Avatar name={`${p.first_name} ${p.last_name}`} size="sm" />
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                                                                {p.first_name} {p.last_name}
                                                            </p>
                                                            {children.length > 0 && (
                                                                <p className="text-[10px] text-slate-400 flex items-center gap-1 truncate">
                                                                    <GraduationCap size={9} />
                                                                    {children.map(c => `${c.first_name} ${c.last_name}`).join(', ')}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* Selected parent badge */}
                            {selectedParent && (
                                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center gap-2.5">
                                    <Avatar name={`${selectedParent.first_name} ${selectedParent.last_name}`} size="sm" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-amber-800 dark:text-amber-200 truncate">
                                            {selectedParent.first_name} {selectedParent.last_name}
                                        </p>
                                        {(parentChildren[selectedParent.id] || []).length > 0 && (
                                            <p className="text-[10px] text-amber-600/70 dark:text-amber-400/70 flex items-center gap-1">
                                                <GraduationCap size={9} />
                                                {(parentChildren[selectedParent.id] || []).map(c => c.first_name).join(', ')}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Message textarea */}
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                                    Message
                                </label>
                                <textarea
                                    rows={3}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"
                                    placeholder="Write your message to the parent..."
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={sending || !selectedParent || !content.trim()}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm rounded-xl hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-amber-500/20"
                            >
                                {sending ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                                {sending ? 'Sending...' : 'Send Message'}
                            </button>
                        </form>
                    </div>

                    {/* Conversations list */}
                    <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl shadow-xl overflow-hidden">
                        <div className="p-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-600 dark:text-white flex items-center gap-2">
                                <Inbox size={13} className="text-indigo-500" /> Conversations
                                <span className="bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    {conversations.length}
                                </span>
                            </h3>
                            <button onClick={() => refetch()} className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 transition-colors">
                                <RefreshCw size={13} />
                            </button>
                        </div>

                        {msgLoading ? (
                            <div className="flex items-center justify-center py-10 text-slate-400">
                                <RefreshCw size={20} className="animate-spin" />
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="text-center py-10 px-4 text-slate-400">
                                <MessageSquare size={36} className="mx-auto mb-2 opacity-25" />
                                <p className="text-xs">No conversations yet.</p>
                                <p className="text-[10px] text-slate-300 dark:text-slate-600 mt-1">Send a message using the form above.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 dark:divide-white/5 max-h-72 overflow-y-auto">
                                {conversations.map(conv => {
                                    const parent = parents.find(p => p.id === conv.partnerId);
                                    const children = parentChildren[conv.partnerId] || [];
                                    const lastMsg = conv.messages[conv.messages.length - 1];
                                    const isActive = activeThread === conv.partnerId;
                                    return (
                                        <button key={conv.partnerId}
                                            onClick={() => setActiveThread(conv.partnerId)}
                                            className={`w-full text-left p-3.5 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors flex items-start gap-3 ${isActive ? 'bg-amber-50 dark:bg-amber-500/10 border-l-2 border-amber-500' : ''}`}>
                                            <Avatar name={conv.partnerName || `${parent?.first_name} ${parent?.last_name}`} size="sm" />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-baseline justify-between gap-1">
                                                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">
                                                        {conv.partnerName || `${parent?.first_name || ''} ${parent?.last_name || ''}`}
                                                    </p>
                                                    <span className="text-[9px] text-slate-400 shrink-0">{timeAgo(conv.lastTime)}</span>
                                                </div>
                                                {children.length > 0 && (
                                                    <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                                                        <GraduationCap size={8} />
                                                        {children.map(c => c.first_name).join(', ')}
                                                    </p>
                                                )}
                                                {lastMsg && (
                                                    <p className="text-[11px] text-slate-400 truncate mt-0.5">{lastMsg.content}</p>
                                                )}
                                            </div>
                                            <ChevronRight size={14} className={`shrink-0 mt-1 ${isActive ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}`} />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── RIGHT: Thread view ── */}
                <div className="xl:col-span-2">
                    {!activeThread ? (
                        <div className="h-full min-h-[400px] bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl shadow-xl flex flex-col items-center justify-center text-slate-400 gap-3">
                            <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                                <MessageSquare size={28} className="text-amber-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No conversation selected</p>
                                <p className="text-xs text-slate-400 mt-1">Choose a conversation on the left or compose a new message</p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl shadow-xl flex flex-col overflow-hidden" style={{ minHeight: '520px' }}>

                            {/* Thread header */}
                            <div className="p-4 border-b border-slate-100 dark:border-white/10 flex items-center gap-3 bg-gradient-to-r from-amber-50/60 dark:from-amber-500/5 to-transparent">
                                <Avatar name={activeConv?.partnerName || `${activeParent?.first_name} ${activeParent?.last_name}`} size="md" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800 dark:text-white text-sm">
                                        {activeConv?.partnerName || `${activeParent?.first_name || ''} ${activeParent?.last_name || ''}`}
                                    </p>
                                    {activeParentChildren.length > 0 && (
                                        <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                            <GraduationCap size={10} />
                                            Parent of: {activeParentChildren.map(c => `${c.first_name} ${c.last_name}`).join(', ')}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 px-2 py-1 rounded-full font-bold">
                                        {threadMessages.length} message{threadMessages.length !== 1 ? 's' : ''}
                                    </span>
                                    <button onClick={() => setActiveThread(null)}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors lg:hidden">
                                        <X size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Messages */}
                            <div ref={threadRef} className="flex-1 overflow-y-auto p-5 space-y-4" style={{ maxHeight: '380px' }}>
                                {threadMessages.length === 0 ? (
                                    <div className="flex items-center justify-center h-32 text-slate-400 text-sm">
                                        No messages in this conversation yet.
                                    </div>
                                ) : threadMessages.map(m => {
                                    const isMe = m.sender === myId || m.sender_name === profile.username || m.sender_name === `${profile.first_name} ${profile.last_name}`;
                                    return (
                                        <div key={m.id} className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                                            {!isMe && <Avatar name={m.sender_name} size="sm" />}
                                            <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                                                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${isMe
                                                    ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-br-sm shadow-lg shadow-amber-500/20'
                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white rounded-bl-sm'
                                                    }`}>
                                                    {m.content}
                                                </div>
                                                <span className={`text-[10px] text-slate-400 px-1 flex items-center gap-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                    {isMe && <Check size={10} className="text-amber-400" />}
                                                    {timeAgo(m.timestamp)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Reply form */}
                            <div className="p-4 border-t border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-black/20">
                                <form onSubmit={handleReply} className="flex gap-2 items-end">
                                    <textarea
                                        rows={2}
                                        className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 resize-none"
                                        placeholder={`Reply to ${activeConv?.partnerName?.split(' ')[0] || 'parent'}...`}
                                        value={replyContent}
                                        onChange={e => setReplyContent(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleReply(e); } }}
                                    />
                                    <button
                                        type="submit"
                                        disabled={replying || !replyContent.trim()}
                                        className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold text-sm disabled:opacity-50 hover:opacity-90 transition-all shadow-md shadow-amber-500/20 whitespace-nowrap"
                                    >
                                        {replying ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                                        Reply
                                    </button>
                                </form>
                                <p className="text-[10px] text-slate-400 mt-1.5 pl-1">Press Enter to send · Shift+Enter for new line</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
