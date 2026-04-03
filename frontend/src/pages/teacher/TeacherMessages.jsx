import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useLocation } from 'react-router-dom';
import { Send, User, Clock } from 'lucide-react';

const StatusBanner = ({ msg }) => msg ? (
    <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl text-sm font-bold shadow-2xl backdrop-blur-xl animate-bounce ${msg.startsWith('✅') ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'}`}>{msg}</div>
) : null;

function TeacherMessages() {
    const { data: users = [] } = useFetchData(['users'], '/users/list/');
    const { data: messages = [] } = useFetchData(['messages'], '/communication/messages/');
    const { mutate: createMessage, isPending: sending } = useCreateData('/communication/messages/', ['messages']);
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');
    const { data: students = [] } = useFetchData(['students'], '/students/');

    const location = useLocation();
    const incoming = location.state || {};

    const myId = profile.id;

    // Build a list of parents from the teacher's students (known parents)
    const myParents = useMemo(() => {
        const parentMap = new Map();
        students.forEach(s => {
            if (s.parent_id && s.parent_name) {
                if (!parentMap.has(s.parent_id)) {
                    parentMap.set(s.parent_id, {
                        id: s.parent_id,
                        name: s.parent_name,
                        studentNames: []
                    });
                }
                const studentName = `${s.user_details?.first_name || ''} ${s.user_details?.last_name || ''}`.trim();
                parentMap.get(s.parent_id).studentNames.push(studentName);
            }
        });
        return Array.from(parentMap.values());
    }, [students]);

    // Potential recipients: parents of teacher's students + any existing conversation partners
    const potentialRecipients = useMemo(() => {
        const parentIds = new Set(myParents.map(p => p.id));
        // Add parents from students
        const recipients = myParents.map(p => ({
            id: p.id,
            name: p.name,
            label: `${p.name} (Parent of ${p.studentNames.join(', ')})`
        }));
        // Also add any users from existing conversations that aren't already in the list
        const conversationPartnerIds = new Set();
        messages.forEach(m => {
            const partnerId = m.sender === myId ? m.recipient : m.sender;
            if (!parentIds.has(partnerId) && !conversationPartnerIds.has(partnerId) && partnerId !== myId) {
                conversationPartnerIds.add(partnerId);
                const partnerName = m.sender === myId ? m.recipient_name : m.sender_name;
                recipients.push({ id: partnerId, name: partnerName || 'Unknown', label: partnerName || 'Unknown' });
            }
        });
        return recipients;
    }, [myParents, messages, myId]);

    const [receiverId, setReceiverId] = useState('');
    const [content, setContent] = useState('');
    const [msg, setMsg] = useState('');
    const messagesEndRef = useRef(null);

    // Pre-select parent when navigated from student list
    useEffect(() => {
        if (incoming.preSelectParentId) {
            setReceiverId(String(incoming.preSelectParentId));
            if (incoming.studentName) {
                setContent(`Regarding ${incoming.studentName}: `);
            }
            window.history.replaceState({}, document.title);
        }
    }, [incoming]);

    // Group messages by counterpart user
    const conversations = useMemo(() => {
        const map = new Map();
        messages.forEach(m => {
            const counterpartId = m.sender === myId ? m.recipient : m.sender;
            const counterpartName = m.sender === myId ? m.recipient_name : m.sender_name;
            if (!map.has(counterpartId)) {
                map.set(counterpartId, { id: counterpartId, name: counterpartName || 'Unknown', msgs: [] });
            }
            map.get(counterpartId).msgs.push(m);
        });

        Array.from(map.values()).forEach(c => c.msgs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));

        return Array.from(map.values()).sort((a, b) => {
            const lastA = new Date(a.msgs[a.msgs.length - 1].timestamp);
            const lastB = new Date(b.msgs[b.msgs.length - 1].timestamp);
            return lastB - lastA;
        });
    }, [messages, myId]);

    const activeConversation = conversations.find(c => String(c.id) === String(receiverId))?.msgs || [];

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeConversation]);

    const send = e => {
        e.preventDefault();
        if (!receiverId) return showMsg('❌ Please select a recipient.');
        if (!content.trim()) return;
        const recipientId = Number(receiverId);
        createMessage({ recipient: recipientId, content }, {
            onSuccess: () => { setContent(''); },
            onError: () => showMsg('❌ Error sending.')
        });
    };

    const showMsg = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000); };

    const timeAgo = (dateStr) => {
        if (!dateStr) return '';
        const diff = Date.now() - new Date(dateStr).getTime();
        const m = Math.floor(diff / 60000);
        if (m < 1) return 'now';
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60);
        if (h < 24) return `${h}h`;
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const selectedRecipient = potentialRecipients.find(r => String(r.id) === String(receiverId));
    const selectedUserName = selectedRecipient?.name || (conversations.find(c => String(c.id) === String(receiverId))?.name || '');

    return (
        <div className="p-4 sm:p-8 lg:p-12 h-[calc(100vh-80px)] flex flex-col relative z-10 w-full max-w-7xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-fuchsia-200 tracking-tight mb-6">Messages</h2>

            {/* Context banner when coming from student list */}
            {incoming.studentName && receiverId && (
                <div className="mb-4 p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center gap-2.5 text-sm text-indigo-300">
                    <span className="text-lg">👤</span>
                    <span>Messaging parent of <strong>{incoming.studentName}</strong>
                        {incoming.preSelectParentName && <> — <span className="text-white">{incoming.preSelectParentName}</span></>}
                    </span>
                </div>
            )}

            <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
                {/* Conversations Sidebar */}
                <div className="w-full md:w-80 flex flex-col bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 overflow-hidden shrink-0">
                    <div className="p-4 border-b border-white/10">
                        <select
                            className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/50 outline-none text-sm font-medium"
                            value={receiverId}
                            onChange={e => setReceiverId(e.target.value)}
                        >
                            <option value="" className="text-slate-800">New Conversation...</option>
                            {potentialRecipients.map(r => <option key={r.id} value={r.id} className="text-slate-800">{r.label}</option>)}
                        </select>
                    </div>
                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {conversations.length === 0 ? (
                            <div className="p-6 text-center text-slate-500 text-sm">
                                <span className="block text-4xl mb-3">💬</span>
                                No conversations yet.<br />
                                <span className="text-xs text-slate-600">Select a parent above to start</span>
                            </div>
                        ) : (
                            conversations.map(c => {
                                const lastMsg = c.msgs[c.msgs.length - 1];
                                const unread = c.msgs.filter(m => m.sender !== myId && !m.is_read).length;
                                return (
                                    <button
                                        key={c.id}
                                        onClick={() => setReceiverId(String(c.id))}
                                        className={`w-full text-left p-4 hover:bg-white/5 transition-all border-l-4 ${String(receiverId) === String(c.id) ? 'border-indigo-500 bg-white/5' : 'border-transparent'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-fuchsia-600/20 flex items-center justify-center shrink-0 border border-indigo-500/30">
                                                <span className="text-indigo-300 font-black text-sm">{(c.name?.[0] || '?').toUpperCase()}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center">
                                                    <p className="font-bold text-white text-sm truncate">{c.name}</p>
                                                    <span className="text-[10px] text-slate-500 shrink-0 ml-2">{timeAgo(lastMsg?.timestamp)}</span>
                                                </div>
                                                <p className="text-slate-400 text-xs truncate mt-0.5">{lastMsg?.content}</p>
                                            </div>
                                            {unread > 0 && (
                                                <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                                                    <span className="text-white text-[10px] font-black">{unread}</span>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/10 overflow-hidden relative">
                    <StatusBanner msg={msg} />

                    {!receiverId ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-3">
                            <span className="text-6xl">💬</span>
                            <p className="text-sm font-medium">Select a conversation or start a new one</p>
                        </div>
                    ) : (
                        <>
                            {/* Chat header */}
                            <div className="px-6 py-4 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center border border-indigo-400/30">
                                    <span className="text-white font-black text-sm">{(selectedUserName?.[0] || '?').toUpperCase()}</span>
                                </div>
                                <div>
                                    <p className="font-bold text-white text-sm">{selectedUserName || 'Unknown'}</p>
                                    <p className="text-[11px] text-slate-400">{activeConversation.length} messages</p>
                                </div>
                            </div>

                            {/* Messages Feed */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 custom-scrollbar">
                                {activeConversation.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-500">
                                        <Send size={48} className="mb-4 opacity-20" />
                                        <p>Send a message to start the conversation</p>
                                    </div>
                                ) : (
                                    activeConversation.map(m => {
                                        const isMe = m.sender === myId;
                                        return (
                                            <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[75%] rounded-2xl p-4 ${isMe ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-br-sm' : 'bg-white/10 text-slate-200 border border-white/5 rounded-bl-sm'}`}>
                                                    {!isMe && <p className="text-[10px] font-bold text-indigo-400 mb-1 uppercase tracking-wider">{m.sender_name}</p>}
                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
                                                    <div className={`flex items-center gap-1 mt-2 text-[10px] uppercase tracking-widest ${isMe ? 'text-indigo-200 justify-end' : 'text-slate-400'}`}>
                                                        <Clock size={10} />
                                                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Message Input */}
                            <div className="p-4 border-t border-white/10 bg-black/20">
                                <form onSubmit={send} className="flex gap-3">
                                    <input
                                        className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500/50 focus:outline-none transition-all text-sm"
                                        placeholder="Type your message..."
                                        value={content}
                                        onChange={e => setContent(e.target.value)}
                                        required
                                        disabled={sending}
                                    />
                                    <button
                                        type="submit"
                                        disabled={sending || !content.trim()}
                                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center gap-2"
                                    >
                                        <Send size={16} /> <span className="hidden sm:inline">Send</span>
                                    </button>
                                </form>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.2); }
            `}
            </style>
        </div>
    );
}

export default TeacherMessages;
