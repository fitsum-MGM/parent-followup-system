import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function RegistrarClassesScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: classrooms = [], isLoading } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');
    const [search, setSearch] = useState('');

    const teacherMap = useMemo(() => {
        const m = {};
        users.forEach(u => m[u.id] = u.first_name ? `${u.first_name} ${u.last_name}` : u.username);
        return m;
    }, [users]);

    const filtered = useMemo(() => {
        return classrooms.filter(c => {
            const q = search.toLowerCase();
            return (c.name || '').toLowerCase().includes(q) || (c.room_number || '').toLowerCase().includes(q);
        });
    }, [classrooms, search]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#b45309', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Classrooms</Text>
                    <Text style={s.subtitle}>{filtered.length} active classes</Text>
                </View>

                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <TextInput
                        style={s.searchBar}
                        placeholder="Search by class name or room..."
                        placeholderTextColor="#94a3b8"
                        value={search}
                        onChangeText={setSearch}
                    />
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#f59e0b" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? <Text style={s.emptyText}>No classrooms found.</Text> :
                            filtered.map((c) => {
                                return (
                                    <View key={c.id} style={s.card}>
                                        <View style={s.cardHeader}>
                                            <View style={s.titleRow}>
                                                <Text style={s.icon}>🏫</Text>
                                                <Text style={s.roomName}>{c.name}</Text>
                                            </View>
                                            <View style={s.badge}>
                                                <Text style={s.badgeText}>Grade {c.grade_level}</Text>
                                            </View>
                                        </View>

                                        <View style={s.infoRow}>
                                            <Text style={s.infoLabel}>Room</Text>
                                            <Text style={s.infoValue}>{c.room_number || 'TBD'}</Text>
                                        </View>
                                        <View style={s.infoRow}>
                                            <Text style={s.infoLabel}>Homeroom Teacher</Text>
                                            <Text style={s.infoValue}>{teacherMap[c.homeroom_teacher] || 'Not Assigned'}</Text>
                                        </View>
                                        <View style={s.infoRow}>
                                            <Text style={s.infoLabel}>Capacity</Text>
                                            <Text style={[s.infoValue, { color: c.student_count >= c.capacity ? '#ef4444' : '#10b981' }]}>
                                                {c.student_count} / {c.capacity} students
                                            </Text>
                                        </View>

                                        {/* Capacity Bar */}
                                        <View style={s.progressBarBg}>
                                            <View style={[s.progressBarFill, {
                                                width: `${Math.min((c.student_count / c.capacity) * 100, 100)}%`,
                                                backgroundColor: c.student_count >= c.capacity ? '#ef4444' : '#10b981'
                                            }]} />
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
    subtitle: { fontSize: 13, color: '#fcd34d', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    searchBar: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    icon: { fontSize: 22, marginRight: 10 },
    roomName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    badge: { backgroundColor: 'rgba(245,158,11,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { color: '#fcd34d', fontSize: 11, fontWeight: 'bold' },

    infoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    infoLabel: { color: '#94a3b8', fontSize: 13 },
    infoValue: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

    progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, marginTop: 10, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 3 }
});
