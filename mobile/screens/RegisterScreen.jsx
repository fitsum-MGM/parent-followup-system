import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
    ActivityIndicator, Alert, Dimensions, KeyboardAvoidingView, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import api from '../api';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

const ROLES = [
    { value: 'TEACHER', label: 'Teacher', icon: '👨‍🏫', accent: '#3B82F6', gradient: ['#1E40AF', '#0F172A'] },
    { value: 'LIBRARIAN', label: 'Librarian', icon: '📚', accent: '#F43F5E', gradient: ['#4C0519', '#0F172A'] },
    { value: 'REGISTRAR', label: 'Registrar', icon: '📝', accent: '#D946EF', gradient: ['#701A75', '#0F172A'] },
    { value: 'DEPARTMENT_HEAD', label: 'Dept Head', icon: '🏢', accent: '#06B6D4', gradient: ['#042F2E', '#0F172A'] },
    { value: 'PRINCIPAL', label: 'Principal', icon: '🏫', accent: '#F59E0B', gradient: ['#451A03', '#0F172A'] },
    { value: 'ADMIN', label: 'Admin', icon: 'âš™ï¸ ', accent: '#6366F1', gradient: ['#1E1B4B', '#0F172A'] },
];

export default function RegisterScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const [step, setStep] = useState(1);
    const [role, setRole] = useState(null);
    const [form, setForm] = useState({
        username: '', email: '', password: '', confirm_password: '',
        first_name: '', last_name: '', phone_number: '', department: ''
    });
    const [loading, setLoading] = useState(false);

    const selectedRole = ROLES.find(r => r.value === role);

    const updateForm = (key, val) => setForm(f => ({ ...f, [key]: val }));

    const handleRegister = async () => {
        if (!form.username || !form.password || !form.first_name || !form.last_name) {
            Alert.alert('Missing fields', 'Please fill in all required fields.');
            return;
        }
        if (form.password !== form.confirm_password) {
            Alert.alert('Password mismatch', 'Your passwords do not match.');
            return;
        }
        if (form.password.length < 6) {
            Alert.alert('Weak password', 'Password must be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            const payload = { ...form, role };
            delete payload.confirm_password;
            await api.post('/users/register/', payload);
            Alert.alert(
                'âœ… Account Created!',
                `Your ${selectedRole?.label} account has been created. You can now log in.`,
                [{ text: 'Go to Login', onPress: () => navigation.replace('Login') }]
            );
        } catch (err) {
            const data = err.response?.data;
            if (data) {
                const msg = Object.entries(data)
                    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${Array.isArray(v) ? v.join(', ') : v}`)
                    .join('\n');
                Alert.alert('Registration Error', msg);
            } else {
                Alert.alert('Error', 'Registration failed. Check your connection.');
            }
        } finally {
            setLoading(false);
        }
    };

    const accent = selectedRole?.accent || '#6366F1';

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={s.container}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={[s.orb, { top: -height * 0.1, right: -width * 0.25, backgroundColor: accent }]} />

                <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                    {/* Header */}
                    <View style={s.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                            <Text style={s.backText}>←</Text>
                        </TouchableOpacity>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <Text style={s.headerTitle}>Create Account</Text>
                            <Text style={s.headerSub}>Tana Hayk Secondary School</Text>
                        </View>
                        <View style={{ width: 44 }} />
                    </View>

                    {/* Step indicator */}
                    <View style={s.steps}>
                        {[1, 2].map(st => (
                            <View key={st} style={s.stepRow}>
                                <View style={[s.stepDot, { backgroundColor: step >= st ? accent : 'rgba(255,255,255,0.1)' }]}>
                                    <Text style={s.stepNum}>{st}</Text>
                                </View>
                                <Text style={[s.stepLabel, { color: step >= st ? accent : '#475569' }]}>
                                    {st === 1 ? 'Role' : 'Details'}
                                </Text>
                                {st < 2 && <View style={[s.stepLine, { backgroundColor: step > 1 ? accent : '#1E293B' }]} />}
                            </View>
                        ))}
                    </View>

                    {/* STEP 1 â€” Role Selection */}
                    {step === 1 && (
                        <View>
                            <Text style={s.sectionTitle}>Select Your Role</Text>
                            <View style={s.rolesGrid}>
                                {ROLES.map(r => (
                                    <TouchableOpacity key={r.value} style={[s.roleCard, role === r.value && { borderColor: r.accent, borderWidth: 2, backgroundColor: r.accent + '15' }]}
                                        onPress={() => setRole(r.value)}>
                                        <LinearGradient colors={role === r.value ? r.gradient : ['#1E293B', '#0F172A']} style={s.roleCardInner}>
                                            <Text style={s.roleIcon}>{r.icon}</Text>
                                            <Text style={[s.roleLabel, { color: role === r.value ? r.accent : '#94A3B8' }]}>{r.label}</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <TouchableOpacity
                                style={[s.primaryBtn, { backgroundColor: role ? accent : '#334155', opacity: role ? 1 : 0.7 }]}
                                disabled={!role}
                                onPress={() => setStep(2)}>
                                <Text style={s.primaryBtnText}>Continue â†’</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* STEP 2 â€” User Info */}
                    {step === 2 && (
                        <View>
                            {/* Role Badge */}
                            <View style={[s.roleBadge, { borderColor: accent + '44' }]}>
                                <Text style={s.roleBadgeIcon}>{selectedRole?.icon}</Text>
                                <Text style={[s.roleBadgeText, { color: accent }]}>{selectedRole?.label}</Text>
                                <TouchableOpacity onPress={() => setStep(1)} style={s.changeRoleBtn}>
                                    <Text style={[s.changeRoleText, { color: accent }]}>Change</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Fields */}
                            {[
                                { key: 'first_name', label: 'First Name', ph: 'John', secure: false, required: true },
                                { key: 'last_name', label: 'Last Name', ph: 'Doe', secure: false, required: true },
                                { key: 'username', label: 'Username', ph: 'john_doe', secure: false, required: true },
                                { key: 'email', label: 'Email', ph: 'john@email.com', secure: false, required: false, keyboard: 'email-address' },
                                { key: 'phone_number', label: 'Phone Number', ph: '+251 9...', secure: false, required: false, keyboard: 'phone-pad' },
                                ...(role === 'DEPARTMENT_HEAD' ? [{ key: 'department', label: 'Department', ph: 'e.g. Natural Science', secure: false, required: true }] : []),
                                { key: 'password', label: 'Password', ph: 'â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢', secure: true, required: true },
                                { key: 'confirm_password', label: 'Confirm Password', ph: 'â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢', secure: true, required: true },
                            ].map(field => (
                                <View key={field.key} style={s.fieldGroup}>
                                    <Text style={s.fieldLabel}>{field.label}{field.required ? ' *' : ''}</Text>
                                    <TextInput
                                        style={s.input}
                                        value={form[field.key]}
                                        onChangeText={v => updateForm(field.key, v)}
                                        placeholder={field.ph}
                                        placeholderTextColor="#475569"
                                        secureTextEntry={field.secure}
                                        keyboardType={field.keyboard || 'default'}
                                        autoCapitalize="none"
                                    />
                                </View>
                            ))}

                            <TouchableOpacity
                                style={[s.primaryBtn, { backgroundColor: accent }]}
                                onPress={handleRegister}
                                disabled={loading}>
                                {loading
                                    ? <ActivityIndicator color="#FFF" />
                                    : <Text style={s.primaryBtnText}>Create {selectedRole?.label} Account</Text>
                                }
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Login link */}
                    <TouchableOpacity style={s.loginLink} onPress={() => navigation.replace('Login')}>
                        <Text style={s.loginLinkText}>Already have an account? <Text style={{ color: accent }}>Sign in â†’</Text></Text>
                    </TouchableOpacity>

                    
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    orb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },
    scroll: { paddingHorizontal: 20, paddingBottom: 40 },

    header: { flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingBottom: 20 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: colors.textMuted, fontSize: 20, fontWeight: '900' },
    headerTitle: { fontSize: 22, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    headerSub: { fontSize: 11, color: '#64748B', fontWeight: '700', marginTop: 2 },

    steps: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 28 },
    stepRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    stepDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    stepNum: { color: colors.text, fontWeight: '900', fontSize: 12 },
    stepLabel: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
    stepLine: { width: 32, height: 2, borderRadius: 1 },

    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginBottom: 18, letterSpacing: -0.3 },

    rolesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
    roleCard: { width: '47%', borderRadius: 18, overflow: 'hidden', borderWidth: 1.5, borderColor: (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)') },
    roleCardInner: { padding: 18, alignItems: 'center', gap: 6 },
    roleIcon: { fontSize: 28 },
    roleLabel: { fontWeight: '800', fontSize: 13, textAlign: 'center' },

    roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 22 },
    roleBadgeIcon: { fontSize: 22 },
    roleBadgeText: { flex: 1, fontWeight: '900', fontSize: 15 },
    changeRoleBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)') },
    changeRoleText: { fontWeight: '800', fontSize: 12 },

    fieldGroup: { marginBottom: 14 },
    fieldLabel: { fontSize: 11, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
    input: { backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'), borderWidth: 1.5, borderColor: (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'), borderRadius: 16, paddingHorizontal: 18, paddingVertical: 14, color: colors.text, fontSize: 15, fontWeight: '500' },

    primaryBtn: { paddingVertical: 16, borderRadius: 20, alignItems: 'center', marginTop: 8, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    primaryBtnText: { color: colors.text, fontWeight: '900', fontSize: 15, letterSpacing: 0.3 },

    loginLink: { alignItems: 'center', marginTop: 20 },
    loginLinkText: { color: '#475569', fontSize: 13, fontWeight: '600' },
});
