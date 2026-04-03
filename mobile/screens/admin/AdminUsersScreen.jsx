import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions, Modal, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

// ─── Shared Header ────────────────────────────────────────────────────────────
export const ScreenHeader = ({ title, navigation }) => {
    const insets = useSafeAreaInsets();
    return (
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Text style={styles.backArrow}>‹</Text>
                <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{title}</Text>
            <View style={{ width: 80 }} />
        </View>
    );
};

export default function AdminUsersScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: users = [], isLoading: loading } = useFetchData(['users'], '/users/list/');
    const createUser = useCreateData(['users'], '/users/list/');
    const [filter, setFilter] = useState('ALL');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ first_name: '', last_name: '', username: '', email: '', password: '', phone_number: '', role: 'STUDENT' });

    const handleCreate = async () => {
        if (!form.username || !form.password || !form.first_name || !form.last_name) {
            return Alert.alert('Missing Fields', 'First name, last name, username and password are required.');
        }
        try {
            await createUser.mutateAsync(form);
            setShowModal(false);
            setForm({ first_name: '', last_name: '', username: '', email: '', password: '', phone_number: '', role: 'STUDENT' });
            Alert.alert('✅ Success', `User "${form.username}" created successfully!`);
        } catch (err) {
            // Extract meaningful error from server response
            const data = err?.response?.data;
            let msg = 'Failed to create user.';
            if (data?.username) msg = `Username: ${data.username[0]}`;
            else if (data?.email) msg = `Email: ${data.email[0]}`;
            else if (data?.password) msg = `Password: ${data.password[0]}`;
            else if (typeof data === 'string') msg = data;
            Alert.alert('❌ Error', msg);
        }
    };

    const roles = ['ALL', 'ADMIN', 'TEACHER', 'PARENT', 'STUDENT'];
    const filtered = filter === 'ALL' ? users : users.filter(u => u.role === filter);

    const roleColors = {
        ADMIN: '#EF4444', TEACHER: '#8B5CF6', PARENT: '#10B981', STUDENT: '#3B82F6'
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.08, left: -width * 0.2, backgroundColor: '#4F46E5' }]} />

            <ScreenHeader title="User Management" navigation={navigation} />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterScroll} contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 10 }}>
                {roles.map(r => (
                    <TouchableOpacity key={r} onPress={() => setFilter(r)}>
                        {filter === r ? (
                            <LinearGradient colors={['#4F46E5', '#3730A3']} style={s.filterChip}>
                                <Text style={[s.filterChipText, { color: '#FFFFFF' }]}>{r}</Text>
                            </LinearGradient>
                        ) : (
                            <View style={[s.filterChip, { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]}>
                                <Text style={s.filterChipText}>{r}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {loading ? <ActivityIndicator style={{ marginTop: 40 }} color="#4F46E5" size="large" /> : (
                <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 12 }} showsVerticalScrollIndicator={false}>
                    {filtered.map(user => (
                        <View key={user.id} style={s.userCard}>
                            <LinearGradient colors={[roleColors[user.role] || '#4F46E5', (roleColors[user.role] || '#4F46E5') + '99']} style={s.userAvatar}>
                                <Text style={s.userAvatarText}>
                                    {(user.first_name?.[0] || user.username[0]).toUpperCase()}
                                </Text>
                            </LinearGradient>
                            <View style={{ flex: 1 }}>
                                <Text style={s.userName}>{[user.first_name, user.last_name].filter(Boolean).join(' ')}</Text>
                                <Text style={s.userUsername}>@{user.username}</Text>
                                <Text style={s.userEmail}>{user.email}</Text>
                            </View>
                            <View style={[s.roleBadge, { borderColor: (roleColors[user.role] || '#4F46E5') + '40' }]}>
                                <Text style={[s.roleBadgeText, { color: roleColors[user.role] || '#4F46E5' }]}>{user.role}</Text>
                            </View>
                        </View>
                    ))}
                    
                </ScrollView>
            )}

            <TouchableOpacity style={s.fab} onPress={() => setShowModal(true)}>
                <Text style={s.fabIcon}>+</Text>
            </TouchableOpacity>

            <Modal visible={showModal} transparent animationType="slide">
                <View style={s.modalOverlay}>
                    <View style={s.modalCard}>
                        <Text style={s.modalTitle}>Create New User</Text>
                        <TextInput style={s.input} placeholderTextColor="#64748B" placeholder="First Name" value={form.first_name} onChangeText={t => setForm({ ...form, first_name: t })} />
                        <TextInput style={s.input} placeholderTextColor="#64748B" placeholder="Last Name" value={form.last_name} onChangeText={t => setForm({ ...form, last_name: t })} />
                        <TextInput style={s.input} placeholderTextColor="#64748B" placeholder="Username" value={form.username} onChangeText={t => setForm({ ...form, username: t })} />
                        <TextInput style={s.input} placeholderTextColor="#64748B" placeholder="Password" value={form.password} onChangeText={t => setForm({ ...form, password: t })} secureTextEntry />
                        <TextInput style={s.input} placeholderTextColor="#64748B" placeholder="Email" value={form.email} onChangeText={t => setForm({ ...form, email: t })} keyboardType="email-address" />

                        <View style={s.roleSelectGrid}>
                            {['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD', 'TEACHER', 'LIBRARIAN', 'REGISTRAR', 'PARENT', 'STUDENT'].map(r => (
                                <TouchableOpacity key={r} onPress={() => setForm({ ...form, role: r })} style={[s.roleBtn, form.role === r && s.roleBtnActive]}>
                                    <Text style={[s.roleBtnText, form.role === r && s.roleBtnTextActive]}>{r}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={s.btnRow}>
                            <TouchableOpacity style={s.btn} onPress={() => setShowModal(false)}>
                                <Text style={s.btnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[s.btn, s.btnPrimary]} onPress={handleCreate}>
                                <Text style={s.btnText}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: -0.5,
        flex: 1,
        textAlign: 'center',
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(79,70,229,0.15)',
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderWidth: 1,
        borderColor: 'rgba(79,70,229,0.35)',
        width: 80,
    },
    backArrow: { color: '#818CF8', fontSize: 22, fontWeight: '300', lineHeight: 24 },
    backText: { color: '#818CF8', fontSize: 13, fontWeight: '800' },
});

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 },
    filterScroll: { paddingHorizontal: 16, paddingBottom: 10, maxHeight: 60 },
    filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8, justifyContent: 'center' },
    filterChipText: { color: colors.textMuted, fontWeight: '800', fontSize: 12, letterSpacing: 0.5 },
    userCard: { flexDirection: 'row', padding: 16, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'), borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
    userAvatar: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    userAvatarText: { color: colors.text, fontWeight: '900', fontSize: 18 },
    userName: { color: colors.text, fontSize: 16, fontWeight: '800', marginBottom: 2 },
    userUsername: { color: colors.textMuted, fontSize: 13, fontWeight: '600' },
    userEmail: { color: '#64748B', fontSize: 11, marginTop: 4 },
    roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, marginLeft: 10 },
    roleBadgeText: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
    fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#4F46E5', justifyContent: 'center', alignItems: 'center', shadowColor: '#4F46E5', shadowOpacity: 0.5, shadowRadius: 10, elevation: 8 },
    fabIcon: { color: colors.text, fontSize: 30, fontWeight: '400', lineHeight: 32 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    modalCard: { backgroundColor: colors.surface, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: colors.border },
    modalTitle: { color: colors.text, fontSize: 20, fontWeight: '900', marginBottom: 20 },
    input: { backgroundColor: 'rgba(0,0,0,0.2)', borderWidth: 1, borderColor: colors.border, color: colors.text, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginBottom: 12, fontWeight: '600' },
    roleSelectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    roleBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
    roleBtnActive: { backgroundColor: '#4F46E5', borderColor: '#4F46E5' },
    roleBtnText: { color: colors.textMuted, fontSize: 11, fontWeight: '800' },
    roleBtnTextActive: { color: colors.text },
    btnRow: { flexDirection: 'row', gap: 12 },
    btn: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center', backgroundColor: colors.border },
    btnPrimary: { backgroundColor: '#4F46E5' },
    btnText: { color: colors.text, fontWeight: '800' }
});
