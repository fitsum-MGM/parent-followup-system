import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function RegistrarStaffScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: users = [], isLoading } = useFetchData(['users'], '/users/list/');
    const [search, setSearch] = useState('');

    const staffList = useMemo(() => {
        return users
            .filter(u => ['TEACHER', 'PRINCIPAL', 'ADMIN', 'LIBRARIAN', 'DEPT_HEAD'].includes(u.role))
            .filter(u => {
                const q = search.toLowerCase();
                const name = `${u.first_name || ''} ${u.last_name || ''} ${u.username || ''}`.toLowerCase();
                const role = (u.role || '').toLowerCase();
                return name.includes(q) || role.includes(q);
            })
            .sort((a, b) => a.role.localeCompare(b.role));
    }, [users, search]);

    const roleColors = {
        PRINCIPAL: { bg: 'rgba(245,158,11,0.2)', text: '#fcd34d' },
        DEPT_HEAD: { bg: 'rgba(139,92,246,0.2)', text: '#c4b5fd' },
        TEACHER: { bg: 'rgba(59,130,246,0.2)', text: '#93c5fd' },
        ADMIN: { bg: 'rgba(239,68,68,0.2)', text: '#fca5a5' },
        LIBRARIAN: { bg: 'rgba(16,185,129,0.2)', text: '#6ee7b7' },
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1e3a8a', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Staff Directory</Text>
                    <Text style={s.subtitle}>{staffList.length} staff members</Text>
                </View>

                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <TextInput
                        style={s.searchBar}
                        placeholder="Search by name, role, username..."
                        placeholderTextColor="#94a3b8"
                        value={search}
                        onChangeText={setSearch}
                    />
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} /> :
                        staffList.length === 0 ? <Text style={s.emptyText}>No staff members found.</Text> :
                            staffList.map((st) => {
                                const rC = roleColors[st.role] || roleColors.TEACHER;
                                return (
                                    <View key={st.id} style={s.card}>
                                        <View style={s.avatar}>
                                            <Text style={s.avatarText}>{(st.first_name?.[0] || 'S').toUpperCase()}</Text>
                                        </View>
                                        <View style={s.cardContent}>
                                            <Text style={s.name}>{[st.first_name, st.last_name].filter(Boolean).join(' ')}</Text>
                                            <Text style={s.username}>@{st.username}</Text>
                                        </View>
                                        <View style={[s.badge, { backgroundColor: rC.bg }]}>
                                            <Text style={[s.badgeText, { color: rC.text }]}>{st.role}</Text>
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
    subtitle: { fontSize: 13, color: '#93c5fd', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    searchBar: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
    avatarText: { color: '#fff', fontSize: 18, fontWeight: '900' },
    cardContent: { flex: 1 },
    name: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    username: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
    badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    badgeText: { fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 }
});
