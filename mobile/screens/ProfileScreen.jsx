import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, ActivityIndicator, Alert, Dimensions, Platform,
    KeyboardAvoidingView
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import SecureStore from '../storage';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../i18n';
import api from '../api';

const { width, height } = Dimensions.get('window');

const ROLE_META = {
    ADMIN:           { color: '#6366F1', label: 'Admin',      icon: '🛡️' },
    PRINCIPAL:       { color: '#F59E0B', label: 'Principal',  icon: '🏛️' },
    DEPARTMENT_HEAD: { color: '#06B6D4', label: 'Dept. Head', icon: '🎯' },
    TEACHER:         { color: '#3B82F6', label: 'Teacher',    icon: '📖' },
    LIBRARIAN:       { color: '#F43F5E', label: 'Librarian',  icon: '📚' },
    REGISTRAR:       { color: '#8B5CF6', label: 'Registrar',  icon: '📋' },
    PARENT:          { color: '#10B981', label: 'Parent',     icon: '👨‍👩‍👧' },
    STUDENT:         { color: '#A855F7', label: 'Student',    icon: '🎓' },
};

// Controlled input field component
function Field({ label, icon, value, onChangeText, placeholder, secureTextEntry, multiline }) {
    const [focused, setFocused] = useState(false);
    return (
        <View style={f.group}>
            <View style={f.labelRow}>
                <Text style={f.icon}>{icon}</Text>
                <Text style={f.label}>{label}</Text>
            </View>
            <TextInput
                style={[f.input, multiline && f.inputMulti, focused && f.inputFocused]}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder || label}
                placeholderTextColor="#475569"
                secureTextEntry={secureTextEntry}
                multiline={multiline}
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                selectionColor="#8B5CF6"
            />
        </View>
    );
}

const f = StyleSheet.create({
    group: { marginBottom: 16, paddingHorizontal: 18 },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    icon: { fontSize: 13 },
    label: { fontSize: 11, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.8 },
    input: {
        backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.10)', borderRadius: 14,
        paddingHorizontal: 16, paddingVertical: 13,
        color: '#F1F5F9', fontSize: 15, fontWeight: '500',
    },
    inputFocused: {
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139,92,246,0.08)',
    },
    inputMulti: { height: 90, textAlignVertical: 'top' },
});

export default function ProfileScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const { t } = useLanguage();
    const { data: profile, isLoading, refetch } = useFetchData(['profile'], '/users/profile/');

    const [mode, setMode] = useState('view'); // 'view' | 'edit' | 'password'
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({});
    const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });

    const roleInfo = ROLE_META[profile?.role] || { color: '#6366F1', label: profile?.role || 'User', icon: '👤' };
    const accent = roleInfo.color;
    const displayName = [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') || profile?.username || '—';
    const initials = (profile?.first_name?.[0] || profile?.username?.[0] || '?').toUpperCase();

    const startEdit = () => {
        setForm({
            first_name: profile?.first_name || '',
            last_name: profile?.last_name || '',
            email: profile?.email || '',
            phone_number: profile?.phone_number || '',
            bio: profile?.bio || '',
        });
        setMode('edit');
    };

    const saveProfile = async () => {
        setSaving(true);
        try {
            await api.patch('/users/profile/', form);
            await refetch();
            Alert.alert('✅ Saved', 'Profile updated successfully.');
            setMode('view');
        } catch (e) {
            Alert.alert('❌ Error', e?.response?.data?.detail || 'Could not update profile.');
        } finally {
            setSaving(false);
        }
    };

    const savePassword = async () => {
        if (!pwForm.current_password || !pwForm.new_password || !pwForm.confirm_password) {
            return Alert.alert('Missing fields', 'Please fill all password fields.');
        }
        if (pwForm.new_password !== pwForm.confirm_password) {
            return Alert.alert('Mismatch', 'New passwords do not match.');
        }
        if (pwForm.new_password.length < 8) {
            return Alert.alert('Too short', 'Password must be at least 8 characters.');
        }
        setSaving(true);
        try {
            await api.post('/users/change-password/', {
                current_password: pwForm.current_password,
                new_password: pwForm.new_password,
            });
            Alert.alert('✅ Done', 'Password changed successfully.');
            setPwForm({ current_password: '', new_password: '', confirm_password: '' });
            setMode('view');
        } catch (e) {
            const msg = e?.response?.data?.current_password?.[0] || e?.response?.data?.detail || 'Failed to change password.';
            Alert.alert('❌ Error', msg);
        } finally {
            setSaving(false);
        }
    };

    const doLogout = async () => {
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
        await SecureStore.deleteItemAsync('user');
        navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    };

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            if (window.confirm('Are you sure you want to sign out?')) {
                doLogout();
            }
        } else {
            Alert.alert('Sign Out', 'Are you sure?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: doLogout },
            ]);
        }
    };

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F172A' }}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <ActivityIndicator size="large" color="#8B5CF6" />
            </View>
        );
    }

    const INFO_ROWS = [
        { label: 'Email',      icon: '✉️',  value: profile?.email || '—' },
        { label: 'Phone',      icon: '📱',  value: profile?.phone_number || '—' },
        { label: 'Department', icon: '🏢',  value: profile?.department || '—' },
        { label: 'Bio',        icon: '📝',  value: profile?.bio || 'No bio yet.' },
    ];

    return (
        <KeyboardAvoidingView
            style={styles.page}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ExpoStatusBar style="light" />
            <LinearGradient colors={['#0F0C29', '#1a1040', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[styles.orb, styles.orb1, { backgroundColor: accent }]} />
            <View style={[styles.orb, styles.orb2, { backgroundColor: accent }]} />

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                {/* Top Header */}
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Text style={styles.backText}>{'←'}</Text>
                    </TouchableOpacity>
                    <Text style={styles.pageTitle}>
                        {mode === 'password' ? 'Change Password' : 'My Profile'}
                    </Text>
                    {mode === 'view' && (
                        <TouchableOpacity onPress={startEdit} style={[styles.topBtn, { backgroundColor: accent + '22', borderColor: accent + '44' }]}>
                            <Text style={[styles.topBtnTxt, { color: accent }]}>Edit</Text>
                        </TouchableOpacity>
                    )}
                    {mode !== 'view' && (
                        <TouchableOpacity onPress={() => { setMode('view'); setSaving(false); }} style={styles.topBtn}>
                            <Text style={styles.topBtnTxtMuted}>Cancel</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Avatar Section */}
                {mode !== 'password' && (
                    <View style={styles.avatarSection}>
                        <LinearGradient colors={[accent, accent + 'AA']} style={styles.avatarRing}>
                            <View style={[styles.avatarInner, { backgroundColor: accent }]}>
                                <Text style={styles.avatarInitial}>{initials}</Text>
                            </View>
                        </LinearGradient>
                        <Text style={styles.displayName}>{displayName}</Text>
                        <Text style={styles.usernameText}>{'@'}{profile?.username}</Text>
                        <View style={[styles.roleBadge, { backgroundColor: accent + '20', borderColor: accent + '40' }]}>
                            <Text style={styles.roleIcon}>{roleInfo.icon}</Text>
                            <Text style={[styles.roleLabel, { color: accent }]}>{roleInfo.label}</Text>
                        </View>
                    </View>
                )}

                {/* VIEW MODE */}
                {mode === 'view' && (
                    <View style={[styles.card, { borderColor: accent + '22' }]}>
                        {INFO_ROWS.map((row, idx) => (
                            <View key={row.label} style={[styles.infoRow, idx === INFO_ROWS.length - 1 && { borderBottomWidth: 0 }]}>
                                <View style={styles.infoLabelRow}>
                                    <Text style={styles.infoIcon}>{row.icon}</Text>
                                    <Text style={styles.infoLabel}>{row.label}</Text>
                                </View>
                                <Text style={styles.infoValue}>{row.value}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* EDIT MODE */}
                {mode === 'edit' && (
                    <View style={[styles.card, { borderColor: accent + '22', paddingTop: 16 }]}>
                        <Field label="First Name" icon="👤" value={form.first_name} onChangeText={v => setForm(p => ({ ...p, first_name: v }))} />
                        <Field label="Last Name"  icon="👤" value={form.last_name}  onChangeText={v => setForm(p => ({ ...p, last_name: v }))} />
                        <Field label="Email"      icon="✉️" value={form.email}      onChangeText={v => setForm(p => ({ ...p, email: v }))} />
                        <Field label="Phone"      icon="📱" value={form.phone_number} onChangeText={v => setForm(p => ({ ...p, phone_number: v }))} />
                        <Field label="Bio"        icon="📝" value={form.bio}        onChangeText={v => setForm(p => ({ ...p, bio: v }))} multiline />
                        <TouchableOpacity
                            style={[styles.primaryBtn, { backgroundColor: accent, margin: 18, marginTop: 8 }]}
                            onPress={saveProfile}
                            disabled={saving}
                        >
                            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnTxt}>Save Changes</Text>}
                        </TouchableOpacity>
                    </View>
                )}

                {/* CHANGE PASSWORD MODE */}
                {mode === 'password' && (
                    <View style={[styles.card, { borderColor: '#EF444422', marginTop: 20, paddingTop: 16 }]}>
                        <Field label="Current Password" icon="🔒" value={pwForm.current_password} onChangeText={v => setPwForm(p => ({ ...p, current_password: v }))} secureTextEntry />
                        <Field label="New Password"     icon="🔑" value={pwForm.new_password}     onChangeText={v => setPwForm(p => ({ ...p, new_password: v }))} secureTextEntry />
                        <Field label="Confirm Password" icon="✅" value={pwForm.confirm_password} onChangeText={v => setPwForm(p => ({ ...p, confirm_password: v }))} secureTextEntry />
                        <TouchableOpacity
                            style={[styles.primaryBtn, { backgroundColor: '#EF4444', margin: 18, marginTop: 8 }]}
                            onPress={savePassword}
                            disabled={saving}
                        >
                            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnTxt}>Update Password</Text>}
                        </TouchableOpacity>
                    </View>
                )}

                {/* Quick Actions (view mode only) */}
                {mode === 'view' && (
                    <TouchableOpacity
                        style={[styles.secondaryBtn, { borderColor: '#6366F133', backgroundColor: '#6366F111' }]}
                        onPress={() => setMode('password')}
                    >
                        <Text style={styles.secondaryBtnTxt}>🔑  Change Password</Text>
                    </TouchableOpacity>
                )}

                {/* Sign Out */}
                {mode === 'view' && (
                    <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout} activeOpacity={0.8}>
                        <Text style={styles.signOutTxt}>{'🚪  Sign Out'}</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    page: { flex: 1, backgroundColor: '#0F172A' },
    orb: { position: 'absolute', borderRadius: 999, opacity: 0.10 },
    orb1: { width: height * 0.45, height: height * 0.45, top: -height * 0.12, right: -width * 0.3 },
    orb2: { width: height * 0.35, height: height * 0.35, bottom: height * 0.1, left: -width * 0.25 },
    scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 36 },

    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: 20 },
    backBtn: { width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
    backText: { color: '#fff', fontSize: 20, fontWeight: '700', lineHeight: 24 },
    pageTitle: { color: '#F1F5F9', fontSize: 20, fontWeight: '900', letterSpacing: -0.3 },
    topBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.06)' },
    topBtnTxt: { fontSize: 13, fontWeight: '800' },
    topBtnTxtMuted: { fontSize: 13, fontWeight: '700', color: '#64748B' },

    avatarSection: { alignItems: 'center', paddingVertical: 20 },
    avatarRing: { width: 104, height: 104, borderRadius: 34, justifyContent: 'center', alignItems: 'center', padding: 3, elevation: 14 },
    avatarInner: { width: '100%', height: '100%', borderRadius: 31, justifyContent: 'center', alignItems: 'center' },
    avatarInitial: { color: '#fff', fontWeight: '900', fontSize: 40 },
    displayName: { color: '#F1F5F9', fontSize: 26, fontWeight: '900', marginTop: 16, letterSpacing: -0.5 },
    usernameText: { color: '#64748B', fontSize: 14, fontWeight: '600', marginTop: 4 },
    roleBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 14, borderWidth: 1, marginTop: 12, gap: 8 },
    roleIcon: { fontSize: 16 },
    roleLabel: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2 },

    card: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 24, borderWidth: 1, marginBottom: 14 },
    infoRow: { paddingHorizontal: 18, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
    infoLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    infoIcon: { fontSize: 14 },
    infoLabel: { fontSize: 11, fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: 0.8 },
    infoValue: { fontSize: 15, fontWeight: '600', color: '#CBD5E1' },

    primaryBtn: { paddingVertical: 16, borderRadius: 16, alignItems: 'center' },
    primaryBtnTxt: { color: '#fff', fontWeight: '900', fontSize: 15, letterSpacing: 0.2 },
    secondaryBtn: { paddingVertical: 16, borderRadius: 18, alignItems: 'center', borderWidth: 1, marginBottom: 12 },
    secondaryBtnTxt: { color: '#A5B4FC', fontWeight: '800', fontSize: 15 },
    signOutBtn: { paddingVertical: 17, borderRadius: 18, alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(239,68,68,0.25)', backgroundColor: 'rgba(239,68,68,0.08)' },
    signOutTxt: { color: '#F87171', fontWeight: '900', fontSize: 16 },
});
