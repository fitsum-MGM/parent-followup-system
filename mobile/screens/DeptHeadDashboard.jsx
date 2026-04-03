import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function DeptHeadDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: profile = {} } = useFetchData(['profile'], '/users/profile/');
    const { data: users = [], isLoading: loading } = useFetchData(['users'], '/users/list/');
    const teachers = users.filter(x => x.role === 'TEACHER');

    const dept = profile.department || 'Department';

    const actions = [
        { icon: '📊', label: 'Overview', colors: ['#0D9488', '#0F766E'], route: 'DeptOverview' },
        { icon: '👨‍🏫', label: 'Teachers', colors: ['#06B6D4', '#0891B2'], route: 'DeptTeachers' },
        { icon: '📊', label: 'Grades', colors: ['#8B5CF6', '#6D28D9'], route: 'DeptGrades' },
        { icon: '📚', label: 'Subjects', colors: ['#10B981', '#059669'], route: 'DeptSubjects' },
        { icon: '📢', label: 'Announce', colors: ['#F59E0B', '#D97706'], route: 'DeptAnnouncements' },
        { icon: '🗓️', label: 'Events', colors: ['#EF4444', '#B91C1C'], route: 'Events' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#042F2E', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.orb, { top: -height * 0.1, right: -width * 0.2, backgroundColor: '#06B6D4' }]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Department Head</Text>
                        <Text style={s.name}>{dept}</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <BlurViewCompat intensity={20} tint="light" style={s.logoutBlur}>
                            <Text style={s.logoutText}>Profile</Text>
                        </BlurViewCompat>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>📋 Department Overview</Text>
                {loading ? <ActivityIndicator color="#06B6D4" size="large" style={{ marginTop: 40 }} /> : (
                    <View style={s.statsRow}>
                        <View style={s.statWrap}><BlurViewCompat intensity={25} tint="dark" style={s.statCard}><View style={[s.statInner, { borderTopColor: '#06B6D4' }]}>
                            <Text style={[s.statVal, { color: '#06B6D4' }]}>{teachers.length}</Text><Text style={s.statLbl}>Teachers</Text>
                        </View></BlurViewCompat></View>
                        <View style={s.statWrap}><BlurViewCompat intensity={25} tint="dark" style={s.statCard}><View style={[s.statInner, { borderTopColor: '#8B5CF6' }]}>
                            <Text style={[s.statVal, { color: '#8B5CF6' }]}>—</Text><Text style={s.statLbl}>Subjects</Text>
                        </View></BlurViewCompat></View>
                    </View>
                )}

                <Text style={s.sectionTitle}>👨‍🏫 My Teachers</Text>
                {teachers.slice(0, 5).map(t => (
                    <View key={t.id} style={s.teacherCard}>
                        <LinearGradient colors={['#06B6D4', '#0891B2']} style={s.avatar}>
                            <Text style={s.avatarText}>{(t.first_name?.[0] || t.username[0]).toUpperCase()}</Text>
                        </LinearGradient>
                        <View style={{ flex: 1, marginLeft: 14 }}>
                            <Text style={s.teacherName}>{[t.first_name, t.last_name].filter(Boolean).join(' ')}</Text>
                            <Text style={s.teacherSub}>@{t.username}</Text>
                        </View>
                    </View>
                ))}

                <Text style={s.sectionTitle}>⚡ Quick Actions</Text>
                <View style={s.actionGrid}>
                    {actions.map(a => (
                        <TouchableOpacity key={a.label} style={s.actionButton} onPress={() => navigation.navigate(a.route)}>
                            <LinearGradient colors={a.colors} style={s.actionIconBox}><Text style={{ fontSize: 28 }}>{a.icon}</Text></LinearGradient>
                            <Text style={s.actionLabel}>{a.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    orb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 , paddingRight: 55 },
    greeting: { color: '#67E8F9', fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 4 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 18 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    statWrap: { width: '47%', borderRadius: 20, overflow: 'hidden', boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    statCard: { backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)') },
    statInner: { padding: 22, alignItems: 'center', borderTopWidth: 3 },
    statVal: { fontSize: 34, fontWeight: '900' },
    statLbl: { color: colors.textMuted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
    teacherCard: { backgroundColor: colors.border, borderRadius: 18, padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    avatar: { width: 44, height: 44, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: colors.text, fontWeight: '900', fontSize: 16 },
    teacherName: { color: colors.text, fontWeight: '900', fontSize: 15 },
    teacherSub: { color: '#67E8F9', fontSize: 11, fontWeight: '700', marginTop: 2 },
    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 64, height: 64, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 11, textAlign: 'center' },
});
