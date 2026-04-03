import React, { useState, useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { Picker } from '@react-native-picker/picker';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function TeacherMessagesScreen({ navigation, route }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const incoming = route?.params || {};

    const { data: users = [] } = useFetchData(['users'], '/users/list/');
    const { data: messages = [], isLoading, refetch } = useFetchData(['messages'], '/communication/messages/');
    const { mutate: createMessage } = useCreateData('/communication/messages/', ['messages']);
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');

    const myId = profile.id;
    const potentialRecipients = useMemo(() => users.filter(u => u.id !== myId), [users, myId]);

    const [activeThread, setActiveThread] = useState(incoming.preSelectParentId || null);
    const [content, setContent] = useState(incoming.studentName ? `Regarding ${incoming.studentName}: ` : '');
    const [sending, setSending] = useState(false);
    const [showContacts, setShowContacts] = useState(!incoming.preSelectParentId);
    const scrollRef = useRef(null);

    // Group messages by conversation partner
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

    const threadMessages = useMemo(() => {
        if (!activeThread) return [];
        const conv = conversations.find(c => c.partnerId === activeThread);
        return conv ? [...conv.messages].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)) : [];
    }, [conversations, activeThread]);

    useEffect(() => {
        if (scrollRef.current && threadMessages.length > 0) {
            setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 200);
        }
    }, [threadMessages]);

    const handleSend = () => {
        if (!activeThread || !content.trim()) return;
        setSending(true);
        createMessage({ recipient: activeThread, content: content.trim() }, {
            onSuccess: () => { setContent(''); setSending(false); refetch(); },
            onError: () => { setSending(false); }
        });
    };

    const activeConv = conversations.find(c => c.partnerId === activeThread);
    const activePartner = users.find(u => u.id === activeThread);
    const activePartnerName = activeConv?.partnerName || (activePartner ? `${activePartner.first_name} ${activePartner.last_name}` : '');

    const startNewConversation = (userId) => {
        if (!userId) return;
        setActiveThread(userId);
        setShowContacts(false);
    };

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

    // CONTACTS / CONVERSATIONS VIEW
    if (showContacts && !activeThread) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#1e1b4b', '#0f172a']} style={StyleSheet.absoluteFillObject} />
                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.headerTitle}>Messages</Text>
                    <View style={{ width: 60 }} />
                </View>

                {/* Student context banner */}
                {incoming.studentName && (
                    <View style={s.contextBanner}>
                        <Text style={s.contextText}>👤 Messaging about <Text style={{ fontWeight: '900', color: '#c7d2fe' }}>{incoming.studentName}</Text></Text>
                    </View>
                )}

                {/* New conversation */}
                <View style={s.newConvSection}>
                    <Text style={s.sectionLabel}>NEW CONVERSATION</Text>
                    <View style={s.pickerWrapper}>
                        <Picker selectedValue="" onValueChange={startNewConversation} style={s.picker} dropdownIconColor="#818cf8">
                            <Picker.Item label="Select user to message..." value="" color={theme === 'dark' ? '#94a3b8' : '#64748b'} />
                            {potentialRecipients.map(u => (
                                <Picker.Item key={u.id} label={`${u.first_name} ${u.last_name} (${u.role})`} value={u.id} color={theme === 'dark' ? '#fff' : '#000'} />
                            ))}
                        </Picker>
                    </View>
                </View>

                <Text style={[s.sectionLabel, { marginHorizontal: 20 }]}>RECENT CONVERSATIONS</Text>
                {isLoading ? <ActivityIndicator size="large" color="#818cf8" style={{ marginTop: 40 }} /> : (
                    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                        <View style={{ flex: 1 }} />
                        {conversations.length === 0 ? (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>💬</Text>
                                <Text style={s.emptyTitle}>No conversations yet</Text>
                                <Text style={s.emptyText}>Select a user above to start messaging</Text>
                            </View>
                        ) : conversations.map(conv => {
                            const lastMsg = conv.messages[conv.messages.length - 1];
                            const unread = conv.messages.filter(m => m.sender !== myId && !m.is_read).length;
                            return (
                                <TouchableOpacity key={conv.partnerId} style={s.convItem} onPress={() => { setActiveThread(conv.partnerId); setShowContacts(false); }}>
                                    <LinearGradient colors={['#6366f1', '#4f46e5']} style={s.avatarCircle}>
                                        <Text style={s.avatarTxt}>{(conv.partnerName?.[0] || '?').toUpperCase()}</Text>
                                    </LinearGradient>
                                    <View style={s.convInfo}>
                                        <View style={s.convTopRow}>
                                            <Text style={s.convName} numberOfLines={1}>{conv.partnerName || 'Unknown'}</Text>
                                            <Text style={s.convTime}>{timeAgo(conv.lastTime)}</Text>
                                        </View>
                                        <Text style={s.convPreview} numberOfLines={1}>{lastMsg?.content || ''}</Text>
                                    </View>
                                    {unread > 0 && <View style={s.unreadBadge}><Text style={s.unreadTxt}>{unread}</Text></View>}
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}
            </View>
        );
    }

    // CHAT THREAD VIEW
    return (
        <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <LinearGradient colors={['#1e1b4b', '#0f172a']} style={StyleSheet.absoluteFillObject} />

            <View style={s.chatHeader}>
                <TouchableOpacity onPress={() => { setActiveThread(null); setShowContacts(true); setContent(''); }} style={s.backBtn}>
                    <Text style={s.backBtnText}>←</Text>
                </TouchableOpacity>
                <LinearGradient colors={['#6366f1', '#4f46e5']} style={s.chatAvatar}>
                    <Text style={s.chatAvatarTxt}>{(activePartnerName?.[0] || '?').toUpperCase()}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                    <Text style={s.chatName}>{activePartnerName || 'Unknown'}</Text>
                    <Text style={s.chatSub}>{threadMessages.length} messages</Text>
                </View>
            </View>

            <ScrollView ref={scrollRef} style={s.chatArea} contentContainerStyle={s.chatAreaContent} showsVerticalScrollIndicator={false}>
                        <View style={{ flex: 1 }} />
                        {threadMessages.length === 0 ? (
                    <View style={s.emptyChat}>
                        <Text style={s.emptyChatIcon}>✉️</Text>
                        <Text style={s.emptyChatTxt}>Send a message to start the conversation</Text>
                    </View>
                ) : threadMessages.map(m => {
                    const isMe = m.sender === myId;
                    return (
                        <View key={m.id} style={[s.bubbleRow, isMe ? s.bubbleRowMe : s.bubbleRowThem]}>
                            <View style={[s.bubble, isMe ? s.bubbleMe : s.bubbleThem]}>
                                <Text style={[s.bubbleText, isMe ? s.bubbleTextMe : s.bubbleTextThem]}>{m.content}</Text>
                                <Text style={[s.bubbleTime, isMe ? s.bubbleTimeMe : s.bubbleTimeThem]}>{timeAgo(m.timestamp)}</Text>
                            </View>
                        </View>
                    );
                })}
            </ScrollView>

            <BlurViewCompat intensity={40} tint="dark" style={s.inputBar}>
                <TextInput style={s.inputField} placeholder="Type a message..." placeholderTextColor="#64748b" value={content} onChangeText={setContent} multiline />
                <TouchableOpacity onPress={handleSend} disabled={sending || !content.trim()} style={{ opacity: (!content.trim() || sending) ? 0.4 : 1 }}>
                    <LinearGradient colors={['#6366f1', '#4f46e5']} style={s.sendBtn}>
                        <Text style={s.sendBtnText}>{sending ? '...' : '➤'}</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </BlurViewCompat>
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 15 },
    headerTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
    backBtn: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    backBtnText: { color: '#818cf8', fontWeight: '800', fontSize: 14 },

    contextBanner: { marginHorizontal: 20, marginBottom: 10, padding: 12, borderRadius: 16, backgroundColor: 'rgba(99,102,241,0.1)', borderWidth: 1, borderColor: 'rgba(99,102,241,0.3)' },
    contextText: { color: '#a5b4fc', fontSize: 13, fontWeight: '600' },

    newConvSection: { paddingHorizontal: 20, paddingBottom: 20 },
    sectionLabel: { color: '#94a3b8', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginBottom: 10, marginTop: 10 },
    pickerWrapper: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    picker: { color: '#fff', height: 52 },

    convItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
    avatarCircle: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    avatarTxt: { color: '#fff', fontSize: 20, fontWeight: '900' },
    convInfo: { flex: 1 },
    convTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    convName: { color: '#fff', fontSize: 16, fontWeight: 'bold', flex: 1, marginRight: 10 },
    convTime: { color: '#94a3b8', fontSize: 11, fontWeight: '600' },
    convPreview: { color: '#94a3b8', fontSize: 13, fontWeight: '500' },
    unreadBadge: { backgroundColor: '#6366f1', width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
    unreadTxt: { color: '#fff', fontSize: 11, fontWeight: '900' },

    emptyState: { alignItems: 'center', marginTop: 60 },
    emptyIcon: { fontSize: 60, marginBottom: 15 },
    emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
    emptyText: { color: '#94a3b8', fontSize: 14 },

    chatHeader: { flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingHorizontal: 20, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', gap: 12 },
    chatAvatar: { width: 42, height: 42, borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
    chatAvatarTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
    chatName: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
    chatSub: { color: '#94a3b8', fontSize: 11, fontWeight: '600', marginTop: 2 },

    chatArea: { flex: 1 },
    chatAreaContent: { padding: 16, paddingBottom: 10 },
    emptyChat: { alignItems: 'center', marginTop: 80 },
    emptyChatIcon: { fontSize: 48, marginBottom: 12 },
    emptyChatTxt: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },

    bubbleRow: { marginBottom: 10 },
    bubbleRowMe: { alignItems: 'flex-end' },
    bubbleRowThem: { alignItems: 'flex-start' },
    bubble: { maxWidth: '80%', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
    bubbleMe: { backgroundColor: '#6366f1', borderBottomRightRadius: 4 },
    bubbleThem: { backgroundColor: 'rgba(255,255,255,0.08)', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
    bubbleText: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
    bubbleTextMe: { color: '#fff' },
    bubbleTextThem: { color: '#e2e8f0' },
    bubbleTime: { fontSize: 10, fontWeight: '600', marginTop: 6 },
    bubbleTimeMe: { color: 'rgba(255,255,255,0.6)', textAlign: 'right' },
    bubbleTimeThem: { color: '#64748b' },

    inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.3)' },
    inputField: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14, marginRight: 10, color: '#fff', fontSize: 15, fontWeight: '500', maxHeight: 120, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
    sendBtn: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5 },
    sendBtnText: { color: '#fff', fontSize: 20, fontWeight: '900' } });
