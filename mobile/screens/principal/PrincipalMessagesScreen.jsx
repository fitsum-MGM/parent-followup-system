import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function PrincipalMessagesScreen({ navigation, route }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    // Check if we navigated here from the student list
    const incoming = route.params || {};

    const { data: users = [], isLoading: usersLoading } = useFetchData(['users'], '/users/list/');
    const { data: messages = [], isLoading: msgLoading, refetch } = useFetchData(['messages'], '/communication/messages/');
    const { mutate: createMessage } = useCreateData('/communication/messages/', ['messages']);
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');

    const parents = useMemo(() => users.filter(u => u.role === 'PARENT'), [users]);
    const myId = profile.id;

    const [activeThread, setActiveThread] = useState(incoming.preSelectParentId || null);
    const [content, setContent] = useState(incoming.studentName ? `Regarding ${incoming.studentName}: ` : '');
    const [sending, setSending] = useState(false);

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

    const handleSend = () => {
        if (!activeThread || !content.trim()) return;
        setSending(true);
        createMessage({ recipient: activeThread, content: content.trim() }, {
            onSuccess: () => { setContent(''); setSending(false); refetch(); },
            onError: () => { alert('Failed to send message'); setSending(false); }
        });
    };

    const activeConv = conversations.find(c => c.partnerId === activeThread);
    const activeParent = parents.find(p => p.id === activeThread);

    if (!activeThread && incoming.preSelectParentId) {
        // Fallback for new conversation creation (parent has no messages yet)
        if (!conversations.find(c => c.partnerId === incoming.preSelectParentId)) {
            conversations.unshift({
                partnerId: incoming.preSelectParentId,
                partnerName: incoming.preSelectParentName,
                messages: [],
                lastTime: new Date()
            });
        }
    }

    return (
        <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <LinearGradient colors={['#78350f', '#0f172a']} style={StyleSheet.absoluteFillObject} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => activeThread && !incoming.preSelectParentId ? setActiveThread(null) : navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backBtnText}>← {activeThread && !incoming.preSelectParentId ? 'Back to Inbox' : 'Back'}</Text>
                </TouchableOpacity>
                <Text style={s.title}>{activeThread ? 'Conversation' : 'Messages Inbox'}</Text>
            </View>

            {incoming.studentName && activeThread && (
                <View style={s.contextBanner}>
                    <Text style={s.contextText}>Messaging parent of {incoming.studentName}</Text>
                </View>
            )}

            {!activeThread ? (
                // Inbox View
                <ScrollView contentContainerStyle={s.inbox} showsVerticalScrollIndicator={false}>
                    {msgLoading ? <ActivityIndicator size="large" color="#f59e0b" style={{ marginTop: 40 }} /> :
                        conversations.length === 0 ? <Text style={s.emptyText}>No conversations found.</Text> :
                            conversations.map(conv => (
                                <TouchableOpacity key={conv.partnerId} style={s.convCard} onPress={() => setActiveThread(conv.partnerId)}>
                                    <View style={s.avatar}><Text style={s.avatarText}>{(conv.partnerName || 'User')[0].toUpperCase()}</Text></View>
                                    <View style={s.convInfo}>
                                        <View style={s.convHeader}>
                                            <Text style={s.convName}>{conv.partnerName || 'Parent'}</Text>
                                            <Text style={s.convTime}>{new Date(conv.lastTime).toLocaleDateString()}</Text>
                                        </View>
                                        <Text style={s.convPreview} numberOfLines={1}>{conv.messages[conv.messages.length - 1]?.content}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                </ScrollView>
            ) : (
                // Thread View
                <View style={s.threadContainer}>
                    <View style={s.threadHeader}>
                        <Text style={s.threadName}>{activeConv?.partnerName || activeParent?.first_name || 'Parent'}</Text>
                    </View>
                    <ScrollView contentContainerStyle={s.threadScroll} showsVerticalScrollIndicator={false}>
                        <View style={{ flex: 1 }} />
                        {threadMessages.length === 0 ? <Text style={s.emptyText}>No messages yet. Send one below.</Text> :
                            threadMessages.map(m => {
                                const isMe = m.sender === myId || String(m.sender) === String(myId);
                                return (
                                    <View key={m.id} style={[s.msgBubble, isMe ? s.msgBubbleMe : s.msgBubbleThem]}>
                                        <Text style={isMe ? s.msgTextMe : s.msgTextThem}>{m.content}</Text>
                                        <Text style={[s.msgTime, isMe ? s.msgTimeMe : s.msgTimeThem]}>
                                            {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                )
                            })}
                    </ScrollView>
                    <View style={s.inputContainer}>
                        <TextInput
                            style={s.input}
                            placeholder="Type a message..."
                            placeholderTextColor="#94a3b8"
                            value={content}
                            onChangeText={setContent}
                            multiline
                        />
                        <TouchableOpacity style={[s.sendBtn, !content.trim() && s.sendBtnDisabled]} onPress={handleSend} disabled={!content.trim() || sending}>
                            {sending ? <ActivityIndicator color="#fff" /> : <Text style={s.sendBtnText}>Send</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { padding: 20, paddingTop: 60, paddingBottom: 15 },
    backBtn: { marginBottom: 15, alignSelf: 'flex-start', padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
    backBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    title: { fontSize: 26, fontWeight: '900', color: '#fff' },

    contextBanner: { backgroundColor: 'rgba(245,158,11,0.2)', padding: 12, marginHorizontal: 20, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(245,158,11,0.4)', marginBottom: 10 },
    contextText: { color: '#fcd34d', fontWeight: 'bold', fontSize: 12, textAlign: 'center' },

    inbox: { paddingHorizontal: 20, paddingBottom: 40 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40 },
    convCard: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', padding: 16, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
    avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#f59e0b', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarText: { color: '#fff', fontSize: 18, fontWeight: '900' },
    convInfo: { flex: 1 },
    convHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    convName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    convTime: { color: '#94a3b8', fontSize: 11 },
    convPreview: { color: '#94a3b8', fontSize: 13 },

    threadContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.2)', borderTopLeftRadius: 30, borderTopRightRadius: 30, overflow: 'hidden' },
    threadHeader: { padding: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)' },
    threadName: { color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
    threadScroll: { padding: 20, flexGrow: 1 },

    msgBubble: { maxWidth: '80%', padding: 14, borderRadius: 20, marginBottom: 10 },
    msgBubbleMe: { alignSelf: 'flex-end', backgroundColor: '#f59e0b', borderBottomRightRadius: 4 },
    msgBubbleThem: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.1)', borderBottomLeftRadius: 4 },
    msgTextMe: { color: '#fff', fontSize: 15 },
    msgTextThem: { color: '#e2e8f0', fontSize: 15 },
    msgTime: { fontSize: 10, marginTop: 5, alignSelf: 'flex-end' },
    msgTimeMe: { color: 'rgba(255,255,255,0.7)' },
    msgTimeThem: { color: '#94a3b8' },

    inputContainer: { flexDirection: 'row', padding: 15, paddingBottom: 30, backgroundColor: 'rgba(15,23,42,0.9)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', alignItems: 'flex-end' },
    input: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: 20, paddingHorizontal: 15, paddingTop: 12, paddingBottom: 12, minHeight: 45, maxHeight: 100, marginRight: 10 },
    sendBtn: { backgroundColor: '#f59e0b', borderRadius: 20, paddingHorizontal: 20, height: 45, justifyContent: 'center', alignItems: 'center' },
    sendBtnDisabled: { opacity: 0.5 },
    sendBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});
