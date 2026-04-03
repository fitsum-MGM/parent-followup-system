import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const AUDIENCES = ['ALL', 'STUDENT', 'TEACHER', 'PARENT'];

export default function PrincipalAnnouncementsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: announcements = [], isLoading } = useFetchData(['announcements'], '/communication/announcements/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const [audienceFilter, setAudienceFilter] = useState('ALL');

    const authorMap = useMemo(() => {
        const m = {};
        users.forEach(u => m[u.id] = u.first_name ? `${u.first_name} ${u.last_name}` : u.username);
        return m;
    }, [users]);

    const filtered = useMemo(() => {
        return announcements
            .filter(a => audienceFilter === 'ALL' || a.target_audience === audienceFilter || a.target_audience === 'ALL')
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }, [announcements, audienceFilter]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#b91c1c', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Announcements</Text>
                    <Text style={s.subtitle}>{filtered.length} visible</Text>
                </View>

                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <View style={s.pickerWrapper}>
                        <Picker selectedValue={audienceFilter} onValueChange={setAudienceFilter} style={s.picker} dropdownIconColor="#fff">
                            <Picker.Item label="All Audiences" value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                            <Picker.Item label="Students Only" value="STUDENT" color={theme === 'dark' ? '#fff' : '#000'} />
                            <Picker.Item label="Teachers Only" value="TEACHER" color={theme === 'dark' ? '#fff' : '#000'} />
                            <Picker.Item label="Parents Only" value="PARENT" color={theme === 'dark' ? '#fff' : '#000'} />
                        </Picker>
                    </View>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#f87171" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? <Text style={s.emptyText}>No announcements found.</Text> :
                            filtered.map((a) => (
                                <View key={a.id} style={s.card}>
                                    <View style={s.cardHeader}>
                                        <View style={s.titleRow}>
                                            <Text style={s.icon}>📣</Text>
                                            <View style={{ flex: 1 }}>
                                                <Text style={s.annTitle}>{a.title}</Text>
                                                <Text style={s.dateText}>{new Date(a.created_at).toLocaleDateString()} â€¢ {authorMap[a.author] || 'Admin'}</Text>
                                            </View>
                                        </View>
                                        <View style={s.badge}>
                                            <Text style={s.badgeText}>{a.target_audience}</Text>
                                        </View>
                                    </View>
                                    <Text style={s.desc}>{a.content}</Text>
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
    subtitle: { fontSize: 13, color: '#fca5a5', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    pickerWrapper: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    picker: { color: '#fff', height: 50 },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    titleRow: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 },
    icon: { fontSize: 22, marginRight: 12 },
    annTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold', marginBottom: 3 },
    dateText: { color: '#94a3b8', fontSize: 11, fontWeight: 'bold' },
    badge: { backgroundColor: 'rgba(239,68,68,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    badgeText: { color: '#fca5a5', fontSize: 10, fontWeight: 'bold' },
    desc: { color: '#cbd5e1', fontSize: 14, lineHeight: 22 }
});
