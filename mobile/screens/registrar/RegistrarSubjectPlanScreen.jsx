import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData, useDeleteData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const { width, height } = Dimensions.get('window');
const GRADES = Array.from({ length: 12 }, (_, i) => String(i + 1));
const SEMESTERS = [{ value: '1', label: 'Semester 1' }, { value: '2', label: 'Semester 2' }];
const STREAMS = [
    { value: '', label: 'N/A (Grades 1–10)' },
    { value: 'NATURAL', label: 'Natural Science' },
    { value: 'SOCIAL', label: 'Social Science' },
];

export default function RegistrarSubjectPlanScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: subjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: academicYears = [] } = useFetchData(['academicYears'], '/academics/academic-years/');
    const { data: plans = [], isLoading: loadingP, refetch } = useFetchData(['gradeSubjectPlans'], '/academics/grade-subject-plans/');
    const { mutate: createPlan } = useCreateData('/academics/grade-subject-plans/', ['gradeSubjectPlans']);
    const { mutate: deletePlan } = useDeleteData(id => `/academics/grade-subject-plans/${id}/`, ['gradeSubjectPlans']);

    const [view, setView] = useState('ASSIGN'); // ASSIGN | PLANS
    const [form, setForm] = useState({ grade_level: '9', semester: '1', stream: '', academic_year: '' });
    const [selectedSubjects, setSelectedSubjects] = useState(new Set());
    const [confirmDel, setConfirmDel] = useState(null);

    const showStream = ['11', '12'].includes(form.grade_level);

    const toggleSubject = (id) => {
        const next = new Set(selectedSubjects);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedSubjects(next);
    };

    const submit = () => {
        if (selectedSubjects.size === 0) return Alert.alert('Error', 'Select at least one subject.');
        const payload = {
            grade_level: form.grade_level,
            semester: form.semester,
            stream: showStream ? form.stream : '',
            academic_year: form.academic_year || null,
            subject_ids: Array.from(selectedSubjects),
        };
        createPlan(payload, {
            onSuccess: () => { Alert.alert('Success', 'Plan saved!'); setSelectedSubjects(new Set()); refetch(); setView('PLANS'); },
            onError: () => Alert.alert('Error', 'Failed to save plan.')
        });
    };

    const handleDelete = (id) => {
        deletePlan(id, {
            onSuccess: () => { Alert.alert('Deleted', 'Plan removed.'); setConfirmDel(null); },
            onError: () => Alert.alert('Error', 'Failed to delete plan.')
        });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#312E81', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#EC4899' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📑</Text>
                    <Text style={s.headerTitle}>Subject Plans</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            {/* Tab Bar */}
            <View style={s.tabBar}>
                <TouchableOpacity onPress={() => setView('ASSIGN')} style={[s.tab, view === 'ASSIGN' && s.tabActive]}>
                    <Text style={[s.tabText, view === 'ASSIGN' && s.tabTextActive]}>Assign Subjects</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setView('PLANS')} style={[s.tab, view === 'PLANS' && s.tabActive]}>
                    <Text style={[s.tabText, view === 'PLANS' && s.tabTextActive]}>Existing Plans</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                {view === 'ASSIGN' ? (
                    <View style={s.card}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.cardTitle}>⚙️ Plan Configuration</Text>
                            
                            <View style={s.pickerRow}>
                                <View style={s.pickerCol}>
                                    <Text style={s.label}>Grade</Text>
                                    <View style={s.pickerBox}>
                                        <Picker selectedValue={form.grade_level} onValueChange={v => setForm(p => ({ ...p, grade_level: v, stream: '' }))} style={s.picker} dropdownIconColor={colors.text}>
                                            {GRADES.map(g => <Picker.Item key={g} label={`Grade ${g}`} value={g} color={colors.text} />)}
                                        </Picker>
                                    </View>
                                </View>
                                <View style={s.pickerCol}>
                                    <Text style={s.label}>Semester</Text>
                                    <View style={s.pickerBox}>
                                        <Picker selectedValue={form.semester} onValueChange={v => setForm(p => ({ ...p, semester: v }))} style={s.picker} dropdownIconColor={colors.text}>
                                            {SEMESTERS.map(sm => <Picker.Item key={sm.value} label={sm.label} value={sm.value} color={colors.text} />)}
                                        </Picker>
                                    </View>
                                </View>
                            </View>

                            <View style={s.pickerRow}>
                                <View style={s.pickerCol}>
                                    <Text style={s.label}>Stream (11-12)</Text>
                                    <View style={[s.pickerBox, !showStream && { opacity: 0.5 }]}>
                                        <Picker selectedValue={form.stream} onValueChange={v => setForm(p => ({ ...p, stream: v }))} enabled={showStream} style={s.picker} dropdownIconColor={colors.text}>
                                            {STREAMS.map(s => <Picker.Item key={s.value} label={s.label} value={s.value} color={colors.text} />)}
                                        </Picker>
                                    </View>
                                </View>
                                <View style={s.pickerCol}>
                                    <Text style={s.label}>Academic Year</Text>
                                    <View style={s.pickerBox}>
                                        <Picker selectedValue={form.academic_year} onValueChange={v => setForm(p => ({ ...p, academic_year: v }))} style={s.picker} dropdownIconColor={colors.text}>
                                            <Picker.Item label="— Any —" value="" color="#64748B" />
                                            {academicYears.map(y => <Picker.Item key={y.id} label={y.name} value={String(y.id)} color={colors.text} />)}
                                        </Picker>
                                    </View>
                                </View>
                            </View>

                            <View style={s.divider} />
                            
                            <View style={s.catHeader}>
                                <Text style={s.cardTitle}>📚 Subject Catalog</Text>
                                <Text style={s.selCount}>{selectedSubjects.size} selected</Text>
                            </View>
                            
                            {loadingS ? (
                                <View style={s.centerBox}><ActivityIndicator color="#EC4899" /></View>
                            ) : subjects.length === 0 ? (
                                <Text style={s.emptyMsg}>No subjects available.</Text>
                            ) : (
                                <View style={s.subjectGrid}>
                                    {subjects.map(sub => {
                                        const isSel = selectedSubjects.has(sub.id);
                                        return (
                                            <TouchableOpacity key={sub.id} onPress={() => toggleSubject(sub.id)} style={[s.subItem, isSel && s.subItemSel]}>
                                                <Text style={[s.subItemText, isSel && s.subItemTextSel]}>{sub.name}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            )}

                            <TouchableOpacity onPress={submit} style={s.submitBtnWrapper}>
                                <LinearGradient colors={['#EC4899', '#DB2777']} style={s.submitBtn}>
                                    <Text style={s.submitBtnText}>💾 Save Plan</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </BlurViewCompat>
                    </View>
                ) : (
                    <View style={s.card}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.cardTitle}>📋 Existing Plans ({plans.length})</Text>
                            {loadingP ? (
                                <View style={s.centerBox}><ActivityIndicator color="#EC4899" /></View>
                            ) : plans.length === 0 ? (
                                <Text style={s.emptyMsg}>No plans created yet.</Text>
                            ) : plans.map(p => (
                                <View key={p.id} style={s.planRow}>
                                    <View style={s.planInfo}>
                                        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                                            <View style={[s.badge, { backgroundColor: '#EC489920', borderColor: '#EC489940' }]}><Text style={[s.badgeTxt, { color: '#EC4899' }]}>Grade {p.grade_level}</Text></View>
                                            <View style={[s.badge, { backgroundColor: '#3B82F620', borderColor: '#3B82F640' }]}><Text style={[s.badgeTxt, { color: '#3B82F6' }]}>Sem {p.semester}</Text></View>
                                            {p.stream && <View style={[s.badge, { backgroundColor: '#F59E0B20', borderColor: '#F59E0B40' }]}><Text style={[s.badgeTxt, { color: '#F59E0B' }]}>{p.stream}</Text></View>}
                                        </View>
                                        <Text style={s.planMeta}>{p.subjects?.length || 0} subjects assigned</Text>
                                        {p.academic_year_name && <Text style={s.planMetaYear}>Year: {p.academic_year_name}</Text>}
                                    </View>
                                    {confirmDel === p.id ? (
                                        <View style={s.delRow}>
                                            <TouchableOpacity onPress={() => handleDelete(p.id)} style={s.delYes}><Text style={s.delYesText}>Delete</Text></TouchableOpacity>
                                            <TouchableOpacity onPress={() => setConfirmDel(null)} style={s.delNo}><Text style={s.delNoText}>Cancel</Text></TouchableOpacity>
                                        </View>
                                    ) : (
                                        <TouchableOpacity onPress={() => setConfirmDel(p.id)} style={s.trashBtn}><Text style={s.trashText}>🗑️</Text></TouchableOpacity>
                                    )}
                                </View>
                            ))}
                        </BlurViewCompat>
                    </View>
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
    backText: { color: '#EC4899', fontSize: 20, fontWeight: '900' },

    tabBar: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 16, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4 },
    tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
    tabActive: { backgroundColor: '#EC4899', boxShadow: '0px 2px 4px rgba(0,0,0,0.4)', elevation: 3 },
    tabText: { color: '#94A3B8', fontSize: 13, fontWeight: '800' },
    tabTextActive: { color: '#FFFFFF' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

    card: { borderRadius: 24, overflow: 'hidden', boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    blurCard: { padding: 22, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    cardTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    pickerRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    pickerCol: { flex: 1 },
    label: { color: '#94A3B8', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, marginLeft: 2 },
    pickerBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: 'hidden' },
    picker: { color: colors.text, height: 48 },
    
    divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 16 },
    
    catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    selCount: { backgroundColor: '#EC489920', color: '#EC4899', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, fontSize: 10, fontWeight: '800', overflow: 'hidden', marginBottom: 16 },

    subjectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    subItem: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
    subItemSel: { backgroundColor: '#EC489920', borderColor: '#EC4899' },
    subItemText: { color: '#94A3B8', fontSize: 13, fontWeight: '700' },
    subItemTextSel: { color: '#EC4899', fontWeight: '900' },

    submitBtnWrapper: { marginTop: 10 },
    submitBtn: { borderRadius: 14, padding: 16, alignItems: 'center' },
    submitBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15, letterSpacing: 0.5 },

    centerBox: { padding: 30, alignItems: 'center' },
    emptyMsg: { color: '#64748B', fontSize: 14, fontWeight: '600', textAlign: 'center', paddingVertical: 20 },

    planRow: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
    planInfo: { flex: 1 },
    badge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
    badgeTxt: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
    planMeta: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
    planMetaYear: { color: '#64748B', fontSize: 10, fontWeight: '700', marginTop: 2 },
    trashBtn: { padding: 8 },
    trashText: { fontSize: 18 },
    delRow: { flexDirection: 'row', gap: 6 },
    delYes: { backgroundColor: '#EF4444', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
    delYesText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
    delNo: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
    delNoText: { color: '#94A3B8', fontSize: 11, fontWeight: '900' },
});
