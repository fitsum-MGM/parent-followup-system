import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, FlatList, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../api';
import { useTheme } from '../ThemeContext';

export default function RegistrarDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const [parentMode, setParentMode] = useState('new'); // 'new' | 'existing'
    const [parentList, setParentList] = useState([]);
    const [selectedParent, setSelectedParent] = useState(null);
    const [parentSearch, setParentSearch] = useState('');
    const [showParentPicker, setShowParentPicker] = useState(false);

    const [form, setForm] = useState({
        student_first_name: '', student_last_name: '', student_username: '', student_password: '', grade_level: 'Grade 9',
        parent_first_name: '', parent_last_name: '', parent_username: '', parent_password: '', parent_phone: '', parent_email: ''
    });
    const [loading, setLoading] = useState(false);

    const updateForm = (key, val) => setForm(f => ({ ...f, [key]: val }));

    // Fetch existing parents
    useEffect(() => {
        (async () => {
            try {
                const res = await api.get('/users/parents/');
                setParentList(res.data);
            } catch (e) { /* silent */ }
        })();
    }, []);

    const filteredParents = useMemo(() => {
        if (!parentSearch) return parentList;
        const q = parentSearch.toLowerCase();
        return parentList.filter(p =>
            `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
            (p.phone_number || '').includes(q)
        );
    }, [parentList, parentSearch]);

    const handleEnroll = async () => {
        if (!form.student_username || !form.student_password) {
            return Alert.alert('Error', 'Student username and password are required.');
        }
        if (parentMode === 'existing' && !selectedParent) {
            return Alert.alert('Error', 'Please select an existing parent.');
        }
        if (parentMode === 'new' && (!form.parent_username || !form.parent_password)) {
            return Alert.alert('Error', 'Parent username and password are required.');
        }

        setLoading(true);
        const payload = {
            student_first_name: form.student_first_name,
            student_last_name: form.student_last_name,
            student_username: form.student_username,
            student_password: form.student_password,
            grade_level: form.grade_level,
        };

        if (parentMode === 'existing') {
            payload.existing_parent_id = selectedParent.id;
        } else {
            payload.parent_first_name = form.parent_first_name;
            payload.parent_last_name = form.parent_last_name;
            payload.parent_username = form.parent_username;
            payload.parent_password = form.parent_password;
            payload.parent_phone = form.parent_phone;
            payload.parent_email = form.parent_email;
        }

        try {
            const res = await api.post('/users/enroll-student/', payload);
            Alert.alert('Success', res.data?.detail || 'Enrollment successful!');
            setForm({
                student_first_name: '', student_last_name: '', student_username: '', student_password: '', grade_level: 'Grade 9',
                parent_first_name: '', parent_last_name: '', parent_username: '', parent_password: '', parent_phone: '', parent_email: ''
            });
            setSelectedParent(null);
            setParentSearch('');
        } catch (err) {
            Alert.alert('Error', err.response?.data?.detail || 'Failed to enroll the student.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={s.container}>
                <LinearGradient colors={theme === 'dark' ? ['#4C1D95', '#0F172A'] : ['#F8FAFC', '#EEF2FF']} style={StyleSheet.absoluteFillObject} />

                {/* Header */}
                <View style={s.header}>
                    <Text style={s.headerTitle}>Enrollment Portal</Text>
                    <Text style={s.headerSub}>Enroll New Student & Link Parent</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={s.profileBtn}>
                        <Text style={s.profileBtnText}>Profile</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

                    {/* Quick Access Links */}
                    <View style={s.actionsGrid}>
                        {[
                            { icon: '👩‍🏫', label: 'Staff', route: 'RegistrarStaff', color: '#3b82f6' },
                            { icon: '🏫', label: 'Classes', route: 'RegistrarClasses', color: '#b45309' },
                            { icon: '📖', label: 'Subjects', route: 'RegistrarSubjects', color: '#10b981' },
                            { icon: '🎓', label: 'Students', route: 'RegistrarStudents', color: '#8b5cf6' },
                            { icon: '📑', label: 'Plans', route: 'RegistrarSubjectPlan', color: '#EC4899' },
                        ].map((a, i) => (
                            <TouchableOpacity key={i} style={[s.actionCard, { borderColor: a.color }]} onPress={() => navigation.navigate(a.route)}>
                                <Text style={s.actionIcon}>{a.icon}</Text>
                                <Text style={[s.actionLabel, { color: a.color }]}>{a.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Student Section */}
                    <View style={s.section}>
                        <View style={[s.sectionHeader, { borderBottomColor: '#A855F7' }]}>
                            <Text style={s.sectionIcon}>🎓</Text>
                            <Text style={[s.sectionTitle, { color: theme === 'dark' ? '#D8B4FE' : '#7C3AED' }]}>STUDENT INFO</Text>
                        </View>
                        {[
                            { key: 'student_first_name', label: 'First Name' },
                            { key: 'student_last_name', label: 'Last Name' },
                            { key: 'student_username', label: 'Username' },
                            { key: 'student_password', label: 'Password', secure: true },
                        ].map(f => (
                            <View key={f.key} style={s.fieldGroup}>
                                <Text style={s.fieldLabel}>{f.label}</Text>
                                <TextInput style={s.input} value={form[f.key]} onChangeText={v => updateForm(f.key, v)} secureTextEntry={f.secure} autoCapitalize="none" placeholderTextColor={colors.textMuted} />
                            </View>
                        ))}

                        <Text style={s.fieldLabel}>Grade Level</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                            {['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map(g => (
                                <TouchableOpacity key={g} onPress={() => updateForm('grade_level', g)} style={[s.pill, form.grade_level === g && { backgroundColor: '#A855F7', borderColor: '#A855F7' }]}>
                                    <Text style={[s.pillText, form.grade_level === g && { color: '#FFF' }]}>{g}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Parent Section */}
                    <View style={s.section}>
                        <View style={[s.sectionHeader, { borderBottomColor: '#10B981' }]}>
                            <Text style={s.sectionIcon}>👨‍👩‍👧</Text>
                            <Text style={[s.sectionTitle, { color: theme === 'dark' ? '#6EE7B7' : '#059669' }]}>PARENT INFO</Text>
                        </View>

                        {/* Toggle: New / Existing */}
                        <View style={s.toggleRow}>
                            <TouchableOpacity
                                onPress={() => { setParentMode('new'); setSelectedParent(null); }}
                                style={[s.toggleBtn, parentMode === 'new' && s.toggleBtnActiveNew]}>
                                <Text style={[s.toggleBtnText, parentMode === 'new' && { color: '#FFF' }]}>➕ New Parent</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setParentMode('existing')}
                                style={[s.toggleBtn, parentMode === 'existing' && s.toggleBtnActiveExisting]}>
                                <Text style={[s.toggleBtnText, parentMode === 'existing' && { color: '#FFF' }]}>✅ Existing Parent</Text>
                            </TouchableOpacity>
                        </View>

                        {parentMode === 'existing' ? (
                            <View>
                                <Text style={[s.fieldLabel, { marginBottom: 12 }]}>Select parent who already has a child enrolled</Text>

                                {/* Selected Parent Card */}
                                {selectedParent && (
                                    <View style={s.selectedParentCard}>
                                        <View style={s.selectedParentAvatar}>
                                            <Text style={s.selectedParentAvatarText}>{selectedParent.first_name?.[0]}{selectedParent.last_name?.[0]}</Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={s.selectedParentName}>{[selectedParent.first_name, selectedParent.last_name].filter(Boolean).join(' ')}</Text>
                                            <Text style={s.selectedParentSub}>{selectedParent.phone_number || 'No phone'} · ID #{selectedParent.id}</Text>
                                        </View>
                                        <TouchableOpacity onPress={() => { setSelectedParent(null); setShowParentPicker(true); }}>
                                            <Text style={{ color: '#EF4444', fontWeight: '800', fontSize: 12 }}>CHANGE</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                {!selectedParent && (
                                    <TouchableOpacity style={s.selectParentBtn} onPress={() => setShowParentPicker(true)}>
                                        <Text style={s.selectParentBtnText}>🔍  Tap to Search & Select Parent</Text>
                                    </TouchableOpacity>
                                )}

                                {/* Parent Picker Modal */}
                                <Modal visible={showParentPicker} animationType="slide" transparent>
                                    <View style={s.modalOverlay}>
                                        <View style={s.modalContent}>
                                            <Text style={s.modalTitle}>Select Existing Parent</Text>
                                            <TextInput
                                                style={s.modalSearch}
                                                placeholder="Search by name or phone..."
                                                placeholderTextColor={colors.textMuted}
                                                value={parentSearch}
                                                onChangeText={setParentSearch}
                                                autoCapitalize="none"
                                            />
                                            <FlatList
                                                data={filteredParents}
                                                keyExtractor={item => String(item.id)}
                                                style={{ flex: 1 }}
                                                renderItem={({ item }) => (
                                                    <TouchableOpacity
                                                        style={[s.parentListItem, selectedParent?.id === item.id && { backgroundColor: theme === 'dark' ? 'rgba(16,185,129,0.15)' : '#ECFDF5' }]}
                                                        onPress={() => { setSelectedParent(item); setShowParentPicker(false); setParentSearch(''); }}>
                                                        <View style={s.parentListAvatar}>
                                                            <Text style={{ color: '#10B981', fontWeight: '900', fontSize: 13 }}>{item.first_name?.[0]}{item.last_name?.[0]}</Text>
                                                        </View>
                                                        <View style={{ flex: 1 }}>
                                                            <Text style={s.parentListName}>{[item.first_name, item.last_name].filter(Boolean).join(' ')}</Text>
                                                            <Text style={s.parentListPhone}>{item.phone_number || 'No phone'}</Text>
                                                        </View>
                                                        {selectedParent?.id === item.id && <Text style={{ color: '#10B981', fontWeight: '900' }}>✓</Text>}
                                                    </TouchableOpacity>
                                                )}
                                                ListEmptyComponent={<Text style={{ color: colors.textMuted, textAlign: 'center', padding: 20 }}>No parents found</Text>}
                                            />
                                            <TouchableOpacity style={s.modalCloseBtn} onPress={() => setShowParentPicker(false)}>
                                                <Text style={s.modalCloseBtnText}>CLOSE</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                </Modal>
                            </View>
                        ) : (
                            /* New Parent Form */
                            <View>
                                {[
                                    { key: 'parent_first_name', label: 'First Name' },
                                    { key: 'parent_last_name', label: 'Last Name' },
                                    { key: 'parent_phone', label: 'Phone Number', keyboard: 'phone-pad' },
                                    { key: 'parent_email', label: 'Email (Optional)', keyboard: 'email-address' },
                                    { key: 'parent_username', label: 'Username' },
                                    { key: 'parent_password', label: 'Password', secure: true },
                                ].map(f => (
                                    <View key={f.key} style={s.fieldGroup}>
                                        <Text style={s.fieldLabel}>{f.label}</Text>
                                        <TextInput style={s.input} value={form[f.key]} onChangeText={v => updateForm(f.key, v)} secureTextEntry={f.secure} keyboardType={f.keyboard || 'default'} autoCapitalize="none" placeholderTextColor={colors.textMuted} />
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                    <TouchableOpacity style={s.primaryBtn} onPress={handleEnroll} disabled={loading}>
                        {loading ? <ActivityIndicator color="#FFF" /> : (
                            <Text style={s.primaryBtnText}>
                                {parentMode === 'existing' ? 'ENROLL & LINK TO PARENT' : 'ENROLL STUDENT & NEW PARENT'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    
                </ScrollView>
            </View>
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: '900', color: colors.text },
    headerSub: { fontSize: 13, color: colors.textMuted, fontWeight: '700', marginTop: 2 },
    profileBtn: { position: 'absolute', top: 60, right: 20, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.border, borderRadius: 12 },
    profileBtnText: { color: theme === 'dark' ? '#E2E8F0' : '#475569', fontWeight: 'bold', fontSize: 12 },

    actionsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    actionCard: { flex: 1, backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#FFF', paddingVertical: 15, paddingHorizontal: 10, borderRadius: 16, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, boxShadow: '0px 2px 4px rgba(0,0,0,0.1)', elevation: 2 },
    actionIcon: { fontSize: 24, marginBottom: 6 },
    actionLabel: { fontWeight: '900', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 },

    scroll: { paddingHorizontal: 20, paddingBottom: 40 },
    section: { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderWidth: 1, borderColor: theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', borderRadius: 24, padding: 20, marginBottom: 20 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, paddingBottom: 12, marginBottom: 16 },
    sectionIcon: { fontSize: 20 },
    sectionTitle: { fontSize: 14, fontWeight: '900', letterSpacing: 1 },

    fieldGroup: { marginBottom: 14 },
    fieldLabel: { fontSize: 11, fontWeight: '800', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
    input: { backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.2)' : '#F8FAFC', borderWidth: 1, borderColor: theme === 'dark' ? colors.border : '#E2E8F0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, color: colors.text, fontSize: 15 },

    pill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: theme === 'dark' ? colors.border : '#E2E8F0', marginRight: 10, borderWidth: 1, borderColor: theme === 'dark' ? colors.border : '#CBD5E1' },
    pillText: { color: colors.textMuted, fontWeight: '800', fontSize: 13 },

    toggleRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    toggleBtn: { flex: 1, paddingVertical: 12, borderRadius: 14, backgroundColor: theme === 'dark' ? colors.border : '#E2E8F0', alignItems: 'center', borderWidth: 1, borderColor: theme === 'dark' ? colors.border : '#CBD5E1' },
    toggleBtnText: { fontWeight: '800', fontSize: 12, color: colors.textMuted, letterSpacing: 0.5 },
    toggleBtnActiveNew: { backgroundColor: '#DB2777', borderColor: '#DB2777' },
    toggleBtnActiveExisting: { backgroundColor: '#10B981', borderColor: '#10B981' },

    selectedParentCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme === 'dark' ? 'rgba(16,185,129,0.1)' : '#ECFDF5', borderWidth: 1, borderColor: theme === 'dark' ? 'rgba(16,185,129,0.3)' : '#A7F3D0', borderRadius: 16, padding: 14, marginBottom: 10 },
    selectedParentAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme === 'dark' ? 'rgba(16,185,129,0.2)' : '#D1FAE5', alignItems: 'center', justifyContent: 'center' },
    selectedParentAvatarText: { color: '#10B981', fontWeight: '900', fontSize: 14 },
    selectedParentName: { color: colors.text, fontWeight: '800', fontSize: 14 },
    selectedParentSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },

    selectParentBtn: { backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F1F5F9', borderWidth: 1, borderColor: theme === 'dark' ? colors.border : '#CBD5E1', borderRadius: 14, padding: 16, alignItems: 'center', borderStyle: 'dashed' },
    selectParentBtnText: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: theme === 'dark' ? '#1E293B' : '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '75%' },
    modalTitle: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 16 },
    modalSearch: { backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.3)' : '#F1F5F9', borderWidth: 1, borderColor: theme === 'dark' ? colors.border : '#E2E8F0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, color: colors.text, fontSize: 14, marginBottom: 12 },
    modalCloseBtn: { marginTop: 12, paddingVertical: 14, borderRadius: 14, backgroundColor: theme === 'dark' ? colors.border : '#E2E8F0', alignItems: 'center' },
    modalCloseBtnText: { color: colors.textMuted, fontWeight: '900', fontSize: 13, letterSpacing: 1 },

    parentListItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#F1F5F9' },
    parentListAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: theme === 'dark' ? 'rgba(16,185,129,0.15)' : '#D1FAE5', alignItems: 'center', justifyContent: 'center' },
    parentListName: { color: colors.text, fontWeight: '700', fontSize: 14 },
    parentListPhone: { color: colors.textMuted, fontSize: 11, marginTop: 2 },

    primaryBtn: { backgroundColor: '#A855F7', paddingVertical: 16, borderRadius: 16, alignItems: 'center', boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5 },
    primaryBtnText: { color: '#FFF', fontWeight: '900', fontSize: 14, letterSpacing: 0.5 },
});
