import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const TYPES = {
    POSITIVE: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', text: '#34d399', icon: 'â­ ï¸ ' },
    NEUTRAL: { bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.3)', text: '#94a3b8', icon: '📝' },
    NEGATIVE: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', text: '#f87171', icon: 'âš ï¸ ' }
};

export default function PrincipalBehaviorScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: notes = [], isLoading } = useFetchData(['behavior'], '/academics/behavior/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');
    const { data: students = [] } = useFetchData(['students'], '/students/');

    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');

    const teacherMap = useMemo(() => {
        const m = {};
        users.filter(u => u.role === 'TEACHER').forEach(t => m[t.id] = t.first_name ? `${t.first_name} ${t.last_name}` : t.username);
        return m;
    }, [users]);

    const studentMap = useMemo(() => {
        const m = {};
        students.forEach(st => m[st.id] = st);
        return m;
    }, [students]);

    const classOptions = useMemo(() => [...new Set(students.map(x => x.assigned_class).filter(Boolean))].sort(), [students]);

    const filtered = useMemo(() => {
        return notes.filter(n => {
            const st = studentMap[n.student] || {};
            const cls = st.assigned_class || 'â€”';
            const name = (n.student_name || '').toLowerCase();
            const desc = (n.description || '').toLowerCase();

            const matchSearch = search === '' || name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase());
            const matchType = typeFilter === 'ALL' || n.note_type === typeFilter;
            const matchClass = classFilter === 'ALL' || cls === classFilter;
            return matchSearch && matchType && matchClass;
        });
    }, [notes, search, typeFilter, classFilter, studentMap]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#047857', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Behavior Notes</Text>
                    <Text style={s.subtitle}>{filtered.length} records</Text>
                </View>

                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <TextInput
                        style={s.searchBar}
                        placeholder="Search student or description..."
                        placeholderTextColor="#94a3b8"
                        value={search}
                        onChangeText={setSearch}
                    />
                    <View style={s.dropdownsRow}>
                        <View style={s.pickerWrapper}>
                            <Picker selectedValue={classFilter} onValueChange={setClassFilter} style={s.picker} dropdownIconColor="#fff">
                                <Picker.Item label="All Classes" value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                                {classOptions.map(c => <Picker.Item key={c} label={c} value={c} color={theme === 'dark' ? '#fff' : '#000'} />)}
                            </Picker>
                        </View>
                        <View style={s.pickerWrapper}>
                            <Picker selectedValue={typeFilter} onValueChange={setTypeFilter} style={s.picker} dropdownIconColor="#fff">
                                <Picker.Item label="Any Type" value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                                {Object.keys(TYPES).map(t => <Picker.Item key={t} label={t} value={t} color={theme === 'dark' ? '#fff' : '#000'} />)}
                            </Picker>
                        </View>
                    </View>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? <Text style={s.emptyText}>No behavior notes found.</Text> :
                            filtered.map((n) => {
                                const t = TYPES[n.note_type] || TYPES.NEUTRAL;
                                const st = studentMap[n.student] || {};
                                return (
                                    <View key={n.id} style={[s.card, { borderColor: t.border, backgroundColor: t.bg }]}>
                                        <View style={s.cardHeader}>
                                            <View style={s.titleRow}>
                                                <Text style={s.icon}>{t.icon}</Text>
                                                <Text style={[s.studentName, { color: t.text }]}>{n.student_name || 'Unknown Student'}</Text>
                                            </View>
                                            <View style={s.badges}>
                                                <View style={s.badge}><Text style={s.badgeText}>{st.assigned_class || 'No Class'}</Text></View>
                                                <Text style={s.dateText}>{new Date(n.date_recorded).toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <Text style={s.desc}>{n.description}</Text>
                                        <View style={s.cardFooter}>
                                            <Text style={s.footerText}>Reported by: {teacherMap[n.teacher] || `Teacher #${n.teacher}`}</Text>
                                        </View>
                                    </View>
                                );
                            })}
                </View>
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1 },
    header: { padding: 20, paddingTop: 60, paddingBottom: 10 },
    backBtn: { marginBottom: 15, alignSelf: 'flex-start', padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
    backBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    title: { fontSize: 28, fontWeight: '900', color: '#fff' },
    subtitle: { fontSize: 13, color: '#a7f3d0', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    searchBar: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 10 },
    dropdownsRow: { flexDirection: 'row', gap: 10 },
    pickerWrapper: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    picker: { color: '#fff', height: 50 },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 },
    icon: { fontSize: 18, marginRight: 8 },
    studentName: { fontSize: 17, fontWeight: 'bold', flex: 1 },
    badges: { alignItems: 'flex-end' },
    badge: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 4 },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    dateText: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: 'bold' },
    desc: { color: '#e2e8f0', fontSize: 14, lineHeight: 20, marginBottom: 12 },
    cardFooter: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 10 },
    footerText: { color: '#94a3b8', fontSize: 11, fontWeight: 'bold' }
});
