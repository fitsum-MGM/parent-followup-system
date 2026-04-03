import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions, Alert, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData, useUpdateData, useDeleteData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function PrincipalAcademicYearsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: years = [], isLoading, refetch } = useFetchData(['academicYears'], '/academics/academic-years/');
    const { mutate: createYear } = useCreateData('/academics/academic-years/', ['academicYears']);
    const { mutate: updateYear } = useUpdateData(id => `/academics/academic-years/${id}/`, ['academicYears']);
    const { mutate: deleteYear } = useDeleteData(id => `/academics/academic-years/${id}/`, ['academicYears']);

    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [confirmId, setConfirmId] = useState(null);

    const submit = () => {
        if (!name || !start || !end) return Alert.alert('Error', 'Name, start date, and end date are required.');
        createYear({ name, start_date: start, end_date: end, is_active: false }, {
            onSuccess: () => { Alert.alert('Success', 'Year created.'); setName(''); setStart(''); setEnd(''); setShowForm(false); refetch(); },
            onError: () => Alert.alert('Error', 'Failed to create year.')
        });
    };

    const toggleActive = (yr) => {
        if (yr.is_active) return; // already active
        Alert.alert('Activate Year', `Set ${yr.name} as the active academic year?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Activate', onPress: () => {
                updateYear({ id: yr.id, data: { is_active: true } }, {
                    onSuccess: () => { Alert.alert('Activated', `${yr.name} is now active.`); refetch(); },
                    onError: () => Alert.alert('Error', 'Failed to activate year.')
                });
            }}
        ]);
    };

    const handleDelete = (id) => {
        deleteYear(id, {
            onSuccess: () => { Alert.alert('Deleted', 'Year removed.'); setConfirmId(null); refetch(); },
            onError: () => Alert.alert('Error', 'Failed to delete year. It may have associated records.')
        });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#7C2D12', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#F97316' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📅</Text>
                    <Text style={s.headerTitle}>Academic Years</Text>
                </View>
                <TouchableOpacity onPress={() => setShowForm(!showForm)} style={s.addBtn}>
                    <Text style={s.addBtnText}>{showForm ? '✕' : '+'}</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                {showForm && (
                    <View style={s.formCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.formTitle}>📅 New Academic Year</Text>
                            <TextInput style={s.input} placeholder="Name (e.g. 2024/2025)" placeholderTextColor="#64748B" value={name} onChangeText={setName} />
                            <View style={s.row2}>
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="Start (YYYY-MM-DD)" placeholderTextColor="#64748B" value={start} onChangeText={setStart} />
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="End (YYYY-MM-DD)" placeholderTextColor="#64748B" value={end} onChangeText={setEnd} />
                            </View>
                            <TouchableOpacity onPress={submit}>
                                <LinearGradient colors={['#F97316', '#EA580C']} style={s.submitBtn}>
                                    <Text style={s.submitBtnText}>📅 Create Year</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </BlurViewCompat>
                    </View>
                )}

                {isLoading ? (
                    <View style={s.centerBox}><ActivityIndicator color="#F97316" size="large" /></View>
                ) : years.length === 0 ? (
                    <Text style={s.emptyMsg}>No academic years found.</Text>
                ) : years.map(yr => (
                    <View key={yr.id} style={[s.yearCard, yr.is_active && s.yearCardActive]}>
                        <View style={s.yearInfo}>
                            <View style={s.yearHeader}>
                                <Text style={s.yearTitle}>{yr.name}</Text>
                                {yr.is_active && (
                                    <View style={s.activeBadge}>
                                        <Text style={s.activeBadgeText}>ACTIVE</Text>
                                    </View>
                                )}
                            </View>
                            <Text style={s.yearDates}>{yr.start_date}  →  {yr.end_date}</Text>
                        </View>
                        
                        <View style={s.actions}>
                            {!yr.is_active && (
                                <TouchableOpacity onPress={() => toggleActive(yr)} style={s.activateBtn}>
                                    <Text style={s.activateBtnText}>Set Active</Text>
                                </TouchableOpacity>
                            )}

                            {confirmId === yr.id ? (
                                <View style={s.delConfirmGroup}>
                                    <TouchableOpacity onPress={() => handleDelete(yr.id)} style={s.delYes}><Text style={s.delYesTxt}>Delete</Text></TouchableOpacity>
                                    <TouchableOpacity onPress={() => setConfirmId(null)} style={s.delNo}><Text style={s.delNoTxt}>Cancel</Text></TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity onPress={() => setConfirmId(yr.id)} style={s.delIconBtn}>
                                    <Text style={s.delIcon}>🗑️</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#F97316', fontSize: 20, fontWeight: '900' },
    addBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F97316', borderRadius: 16 },
    addBtnText: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

    formCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 20, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    blurCard: { padding: 22, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    formTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 14 },
    row2: { flexDirection: 'row', gap: 10 },
    submitBtn: { borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 6 },
    submitBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },

    centerBox: { padding: 40, alignItems: 'center' },
    emptyMsg: { color: '#64748B', fontSize: 14, fontWeight: '600', textAlign: 'center', paddingVertical: 20 },

    yearCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 16, marginBottom: 14 },
    yearCardActive: { borderColor: '#F9731680', backgroundColor: '#F9731610' },
    yearHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    yearTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
    activeBadge: { backgroundColor: '#F97316', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    activeBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
    yearDates: { color: '#94A3B8', fontSize: 13, fontWeight: '600', marginBottom: 16 },

    actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 14 },
    activateBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    activateBtnText: { color: '#CBD5E1', fontSize: 12, fontWeight: '700' },
    
    delConfirmGroup: { flexDirection: 'row', gap: 8 },
    delYes: { backgroundColor: '#EF4444', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
    delYesTxt: { color: '#FFF', fontSize: 12, fontWeight: '800' },
    delNo: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
    delNoTxt: { color: '#94A3B8', fontSize: 12, fontWeight: '800' },
    
    delIconBtn: { padding: 6, opacity: 0.8 },
    delIcon: { fontSize: 16 },
});
