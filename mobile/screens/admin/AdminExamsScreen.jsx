import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const { width, height } = Dimensions.get('window');
const EXAM_TYPES = ['TEST', 'QUIZ', 'MIDTERM', 'FINAL'];
const TYPE_COLORS = { MIDTERM: '#6366F1', FINAL: '#EF4444', QUIZ: '#F59E0B', TEST: '#10B981' };

export default function AdminExamsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: exams = [], isLoading: loadingE, refetch } = useFetchData(['exams'], '/academics/exams/');
    const { data: rooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');
    const { mutate: createExam } = useCreateData('/academics/exams/', ['exams']);
    const { mutate: deleteExam } = useDeleteData(id => `/academics/exams/${id}/`, ['exams']);

    const [form, setForm] = useState({ classroom: '', subject: '', exam_type: 'TEST', date: '', start_time: '', room_number: '' });
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [showForm, setShowForm] = useState(false);
    const [confirmDel, setConfirmDel] = useState(null);

    const updateForm = (key, val) => setForm(p => ({ ...p, [key]: val }));

    const submit = () => {
        if (!form.classroom || !form.subject || !form.date || !form.start_time)
            return Alert.alert('Error', 'Please fill Classroom, Subject, Date & Start time.');
        createExam(form, {
            onSuccess: () => { Alert.alert('Success', 'Exam scheduled!'); setForm({ classroom: '', subject: '', exam_type: 'TEST', date: '', start_time: '', room_number: '' }); setShowForm(false); },
            onError: () => Alert.alert('Error', 'Error scheduling exam.')
        });
    };

    const handleDelete = (id) => {
        deleteExam(id, {
            onSuccess: () => { Alert.alert('Done', 'Exam removed.'); setConfirmDel(null); },
            onError: () => Alert.alert('Error', 'Error removing exam.')
        });
    };

    const filtered = useMemo(() => {
        return exams.filter(e => typeFilter === 'ALL' || e.exam_type === typeFilter)
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [exams, typeFilter]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#450A0A', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#EF4444' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📝</Text>
                    <Text style={s.headerTitle}>Exam Schedules</Text>
                </View>
                <TouchableOpacity onPress={() => setShowForm(!showForm)} style={[s.addBtn, { backgroundColor: '#EF4444' }]}>
                    <Text style={s.addBtnText}>{showForm ? '✕' : '+'}</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Manage exams — {exams.length} total</Text>

                {showForm && (
                    <View style={s.formCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.formTitle}>📝 Schedule New Exam</Text>
                            <View style={s.pickerWrap}>
                                <Text style={s.pickerLabel}>Classroom</Text>
                                <View style={s.pickerBox}>
                                    <Picker selectedValue={form.classroom} onValueChange={v => updateForm('classroom', v)} style={s.picker} dropdownIconColor={colors.text}>
                                        <Picker.Item label="Select Classroom" value="" color="#64748B" />
                                        {rooms.map(r => <Picker.Item key={r.id} label={r.name} value={String(r.id)} color={colors.text} />)}
                                    </Picker>
                                </View>
                            </View>
                            <View style={s.pickerWrap}>
                                <Text style={s.pickerLabel}>Subject</Text>
                                <View style={s.pickerBox}>
                                    <Picker selectedValue={form.subject} onValueChange={v => updateForm('subject', v)} style={s.picker} dropdownIconColor={colors.text}>
                                        <Picker.Item label="Select Subject" value="" color="#64748B" />
                                        {subjects.map(sub => <Picker.Item key={sub.id} label={sub.name} value={String(sub.id)} color={colors.text} />)}
                                    </Picker>
                                </View>
                            </View>
                            <View style={s.pickerWrap}>
                                <Text style={s.pickerLabel}>Exam Type</Text>
                                <View style={s.pickerBox}>
                                    <Picker selectedValue={form.exam_type} onValueChange={v => updateForm('exam_type', v)} style={s.picker} dropdownIconColor={colors.text}>
                                        {EXAM_TYPES.map(t => <Picker.Item key={t} label={t} value={t} color={colors.text} />)}
                                    </Picker>
                                </View>
                            </View>
                            <View style={s.row2}>
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="YYYY-MM-DD" placeholderTextColor="#64748B" value={form.date} onChangeText={v => updateForm('date', v)} />
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="HH:MM" placeholderTextColor="#64748B" value={form.start_time} onChangeText={v => updateForm('start_time', v)} />
                            </View>
                            <TouchableOpacity onPress={submit}>
                                <LinearGradient colors={['#EF4444', '#F97316']} style={s.submitBtn}>
                                    <Text style={s.submitBtnText}>📝 Schedule Exam</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </BlurViewCompat>
                    </View>
                )}

                {/* Type filter chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterRow}>
                    <TouchableOpacity onPress={() => setTypeFilter('ALL')} style={[s.filterChip, typeFilter === 'ALL' && s.filterChipActive]}>
                        <Text style={[s.filterChipText, typeFilter === 'ALL' && s.filterChipTextActive]}>All</Text>
                    </TouchableOpacity>
                    {EXAM_TYPES.map(t => (
                        <TouchableOpacity key={t} onPress={() => setTypeFilter(t === typeFilter ? 'ALL' : t)} style={[s.filterChip, typeFilter === t && s.filterChipActive]}>
                            <Text style={[s.filterChipText, typeFilter === t && s.filterChipTextActive]}>{t} ({exams.filter(e => e.exam_type === t).length})</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {loadingE ? (
                    <View style={{ paddingTop: 60, alignItems: 'center' }}><ActivityIndicator size="large" color="#EF4444" /></View>
                ) : filtered.length === 0 ? (
                    <View style={s.empty}><Text style={s.emptyIcon}>📝</Text><Text style={s.emptyText}>No exams for selected filters</Text></View>
                ) : (
                    filtered.map(e => (
                        <View key={e.id} style={s.examCard}>
                            <BlurViewCompat intensity={25} tint="dark" style={s.blurExam}>
                                <View style={s.examRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.examDate}>{new Date(e.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
                                        <Text style={s.examTime}>{e.start_time}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'center' }}>
                                        <Text style={s.examSubject}>{e.subject_name}</Text>
                                        <View style={s.examClassBadge}><Text style={s.examClassText}>{e.classroom_name}</Text></View>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <View style={[s.typeBadge, { borderColor: (TYPE_COLORS[e.exam_type] || '#64748B') + '50', backgroundColor: (TYPE_COLORS[e.exam_type] || '#64748B') + '15' }]}>
                                            <Text style={[s.typeBadgeText, { color: TYPE_COLORS[e.exam_type] || '#64748B' }]}>{e.exam_type}</Text>
                                        </View>
                                        {confirmDel === e.id ? (
                                            <View style={s.delRow}>
                                                <TouchableOpacity onPress={() => handleDelete(e.id)} style={s.delYes}><Text style={s.delYesText}>Delete</Text></TouchableOpacity>
                                                <TouchableOpacity onPress={() => setConfirmDel(null)} style={s.delNo}><Text style={s.delNoText}>Cancel</Text></TouchableOpacity>
                                            </View>
                                        ) : (
                                            <TouchableOpacity onPress={() => setConfirmDel(e.id)} style={s.trashBtn}><Text style={s.trashText}>🗑️</Text></TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                            </BlurViewCompat>
                        </View>
                    ))
                )}

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#EF4444', fontSize: 20, fontWeight: '900' },
    addBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 16 },
    addBtnText: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 12, marginTop: 4 },

    formCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 20, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    formTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 10 },
    row2: { flexDirection: 'row', gap: 10 },
    pickerWrap: { marginBottom: 10 },
    pickerLabel: { color: '#64748B', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4, marginLeft: 2 },
    pickerBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, overflow: 'hidden' },
    picker: { color: colors.text, height: 50 },
    submitBtn: { borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 6 },
    submitBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },

    filterRow: { marginBottom: 16, flexGrow: 0 },
    filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, marginRight: 8 },
    filterChipActive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },
    filterChipText: { color: '#94A3B8', fontSize: 12, fontWeight: '800' },
    filterChipTextActive: { color: '#FFFFFF' },

    examCard: { borderRadius: 18, overflow: 'hidden', marginBottom: 10, boxShadow: '0px 4px 6px rgba(0,0,0,0.2)', elevation: 4 },
    blurExam: { padding: 16, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    examRow: { flexDirection: 'row', alignItems: 'center' },
    examDate: { fontSize: 14, fontWeight: '900', color: colors.text },
    examTime: { fontSize: 11, fontWeight: '800', color: '#64748B', fontFamily: 'monospace', marginTop: 2 },
    examSubject: { fontSize: 14, fontWeight: '900', color: colors.text, textAlign: 'center' },
    examClassBadge: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4 },
    examClassText: { color: '#94A3B8', fontSize: 10, fontWeight: '800' },
    typeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, marginBottom: 6 },
    typeBadgeText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
    trashBtn: { padding: 6 },
    trashText: { fontSize: 16 },
    delRow: { flexDirection: 'row', gap: 4, marginTop: 4 },
    delYes: { backgroundColor: '#EF4444', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
    delYesText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
    delNo: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
    delNoText: { color: '#94A3B8', fontSize: 10, fontWeight: '900' },

    empty: { alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#64748B', fontSize: 16, fontWeight: '800' },
});
