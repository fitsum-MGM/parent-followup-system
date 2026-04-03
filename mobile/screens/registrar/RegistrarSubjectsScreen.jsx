import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function RegistrarSubjectsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: subjects = [], isLoading } = useFetchData(['subjects'], '/academics/subjects/');
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        return subjects.filter(sub => {
            const q = search.toLowerCase();
            return (sub.name || '').toLowerCase().includes(q) || (sub.code || '').toLowerCase().includes(q);
        }).sort((a, b) => (a.for_grade || '').localeCompare(b.for_grade || ''));
    }, [subjects, search]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#047857', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Subject Catalog</Text>
                    <Text style={s.subtitle}>{filtered.length} subjects found</Text>
                </View>

                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <TextInput
                        style={s.searchBar}
                        placeholder="Search by subject name or code..."
                        placeholderTextColor="#94a3b8"
                        value={search}
                        onChangeText={setSearch}
                    />
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? <Text style={s.emptyText}>No subjects found.</Text> :
                            filtered.map((sub) => (
                                <View key={sub.id} style={s.card}>
                                    <View style={s.cardHeader}>
                                        <View style={s.titleRow}>
                                            <View style={s.iconBox}>
                                                <Text style={s.icon}>📖</Text>
                                            </View>
                                            <View>
                                                <Text style={s.subName}>{sub.name}</Text>
                                                <Text style={s.subCode}>{sub.code}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <View style={s.detailsRow}>
                                        <View style={s.detailCol}>
                                            <Text style={s.detailLabel}>Grade Level</Text>
                                            <Text style={[s.detailValue, { color: '#6ee7b7' }]}>{sub.for_grade || 'All'}</Text>
                                        </View>
                                        <View style={s.detailCol}>
                                            <Text style={s.detailLabel}>Semester</Text>
                                            <Text style={s.detailValue}>{sub.semester || 'Both'}</Text>
                                        </View>
                                        <View style={s.detailCol}>
                                            <Text style={s.detailLabel}>Type</Text>
                                            <View style={s.badge}>
                                                <Text style={s.badgeText}>{sub.for_type === 'social' ? 'Social' : sub.for_type === 'natural' ? 'Natural' : 'Common'}</Text>
                                            </View>
                                        </View>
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
    subtitle: { fontSize: 13, color: '#a7f3d0', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    searchBar: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
    titleRow: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(16,185,129,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    icon: { fontSize: 20 },
    subName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    subCode: { color: '#94a3b8', fontSize: 13, marginTop: 2 },

    detailsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    detailCol: { flex: 1 },
    detailLabel: { color: '#94a3b8', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 4 },
    detailValue: { color: '#fff', fontSize: 14, fontWeight: 'bold' },

    badge: { backgroundColor: 'rgba(255,255,255,0.1)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    badgeText: { color: '#e2e8f0', fontSize: 11, fontWeight: 'bold' }
});
