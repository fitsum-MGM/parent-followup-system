import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { useLanguage } from '../../i18n';
import { Picker } from '@react-native-picker/picker';

export default function PrincipalStudentsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const { t } = useLanguage();
    const s = getStyles(theme, colors);

    const { data: students = [], isLoading: loading } = useFetchData(['students'], '/students/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const [search, setSearch] = useState('');
    const [gradeFilter, setGradeFilter] = useState('ALL');
    const [classFilter, setClassFilter] = useState('ALL');

    const gradeList = useMemo(() => [...new Set(students.map(x => x.grade_level).filter(Boolean))].sort(), [students]);
    const classOptions = useMemo(() => [...new Set(students.map(x => x.assigned_class).filter(Boolean))].sort(), [students]);

    const filtered = useMemo(() => {
        return students.filter(student => {
            const name = `${student.user_first_name || ''} ${student.user_last_name || ''} ${student.student_id_number || ''}`.toLowerCase();
            const matchSearch = search === '' || name.includes(search.toLowerCase());
            const matchGrade = gradeFilter === 'ALL' || student.grade_level === gradeFilter;
            const matchClass = classFilter === 'ALL' || student.assigned_class === classFilter;
            return matchSearch && matchGrade && matchClass;
        });
    }, [students, search, gradeFilter, classFilter]);

    const messageParent = (student) => {
        const parents = users.filter(u => u.role === 'PARENT');
        const parentUser = parents.find(u =>
            u.id === student.parent_id ||
            `${u.first_name} ${u.last_name}`.trim() === (student.parent_name || '').trim()
        );
        navigation.navigate('PrincipalMessages', {
            preSelectParentId: parentUser?.id || null,
            preSelectParentName: student.parent_name || (parentUser ? `${parentUser.first_name} ${parentUser.last_name}` : ''),
            studentName: `${student.user_first_name || ''} ${student.user_last_name || ''}`.trim()
        });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1e3a8a', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>â† Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Students Directory</Text>
                    <Text style={s.subtitle}>{filtered.length} total</Text>
                </View>

                {/* Filters (Sticky) */}
                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <TextInput
                        style={s.searchBar}
                        placeholder="Search by name or ID..."
                        placeholderTextColor="#94a3b8"
                        value={search}
                        onChangeText={setSearch}
                    />
                    <View style={s.dropdownsRow}>
                        <View style={s.pickerWrapper}>
                            <Picker
                                selectedValue={classFilter}
                                onValueChange={setClassFilter}
                                style={s.picker}
                                dropdownIconColor="#fff"
                            >
                                <Picker.Item label="All Classes" value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                                {classOptions.map(c => <Picker.Item key={c} label={c} value={c} color={theme === 'dark' ? '#fff' : '#000'} />)}
                            </Picker>
                        </View>
                        <View style={s.pickerWrapper}>
                            <Picker
                                selectedValue={gradeFilter}
                                onValueChange={setGradeFilter}
                                style={s.picker}
                                dropdownIconColor="#fff"
                            >
                                <Picker.Item label="All Grades" value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                                {gradeList.map(g => <Picker.Item key={g} label={g} value={g} color={theme === 'dark' ? '#fff' : '#000'} />)}
                            </Picker>
                        </View>
                    </View>
                </BlurViewCompat>

                {/* List */}
                <View style={s.listContainer}>
                    {loading ? <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? <Text style={s.emptyText}>No students found.</Text> :
                            filtered.map((sItem) => (
                                <View key={sItem.id} style={s.card}>
                                    <View style={s.cardHeader}>
                                        <View style={s.avatar}>
                                            <Text style={s.avatarText}>{(sItem.user_first_name?.[0] || 'S').toUpperCase()}</Text>
                                        </View>
                                        <View style={s.cardTitleInfo}>
                                            <Text style={s.cardName}>{[sItem.user_first_name, sItem.user_last_name].filter(Boolean).join(' ')}</Text>
                                            <Text style={s.cardSub}>ID: {sItem.student_id_number || sItem.id}</Text>
                                        </View>
                                        <View style={s.badges}>
                                            <View style={[s.badge, { backgroundColor: 'rgba(59,130,246,0.2)' }]}>
                                                <Text style={[s.badgeText, { color: '#60a5fa' }]} numberOfLines={1} adjustsFontSizeToFit>Grade {sItem.grade_level ? String(sItem.grade_level).replace(/grade\s*/i, '') : '-'}</Text>
                                            </View>
                                            <View style={[s.badge, { backgroundColor: 'rgba(139,92,246,0.2)' }]}>
                                                <Text style={[s.badgeText, { color: '#a78bfa' }]}>{sItem.assigned_class || '-'}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={s.cardBody}>
                                        <Text style={s.parentText}>Parent: {sItem.parent_name || 'N/A'}</Text>
                                    </View>

                                    <View style={s.cardFooter}>
                                        <TouchableOpacity
                                            style={s.actionBtn}
                                            onPress={() => messageParent(sItem)}
                                        >
                                            <Text style={s.actionBtnText}>💬 Message Parent</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ))}
                    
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
    subtitle: { fontSize: 13, color: '#94a3b8', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    searchBar: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 10 },
    dropdownsRow: { flexDirection: 'row', gap: 10 },
    pickerWrapper: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    picker: { color: '#fff', height: 50 },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },
    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    avatarText: { color: '#fff', fontSize: 18, fontWeight: '900' },
    cardTitleInfo: { flex: 1, marginRight: 10 },
    cardName: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    cardSub: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
    badges: { flexShrink: 0, alignItems: 'flex-end', gap: 4 },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5, textTransform: 'uppercase' },
    cardBody: { marginTop: 15, paddingVertical: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
    parentText: { color: '#cbd5e1', fontSize: 13 },
    cardFooter: { marginTop: 5 },
    actionBtn: { backgroundColor: 'rgba(245, 158, 11, 0.2)', paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.4)' },
    actionBtnText: { color: '#fcd34d', fontWeight: 'bold', fontSize: 14 }
});
