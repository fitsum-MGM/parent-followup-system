import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function PrincipalDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: users = [], isLoading: loading } = useFetchData(['users'], '/users/list/');
    const stats = {
        students: users.filter(x => x.role === 'STUDENT').length,
        teachers: users.filter(x => x.role === 'TEACHER').length,
        parents: users.filter(x => x.role === 'PARENT').length,
        total: users.length,
    };

    const actions = [
        { icon: '👨‍🎓', label: 'Students', colors: ['#2563EB', '#1E40AF'], route: 'PrincipalStudents' },
        { icon: '📅', label: 'Attendance', colors: ['#10B981', '#059669'], route: 'PrincipalAttendance' },
        { icon: '📊', label: 'Grades', colors: ['#8B5CF6', '#6D28D9'], route: 'PrincipalGrades' },
        { icon: '🕐', label: 'Timetable', colors: ['#9333EA', '#7E22CE'], route: 'PrincipalTimetable' },
        { icon: '👩‍🏫', label: 'Staff', colors: ['#0EA5E9', '#0369A1'], route: 'PrincipalStaff' },
        { icon: '⚖️', label: 'Discipline', colors: ['#EF4444', '#B91C1C'], route: 'PrincipalDisciplinary' },
        { icon: '⭐', label: 'Behavior', colors: ['#059669', '#047857'], route: 'PrincipalBehavior' },
        { icon: '📣', label: 'Announce', colors: ['#DC2626', '#991B1B'], route: 'PrincipalAnnouncements' },
        { icon: '💬', label: 'Messages', colors: ['#F59E0B', '#B45309'], route: 'PrincipalMessages' },
        { icon: '📅', label: 'Acad. Years', colors: ['#F97316', '#C2410C'], route: 'PrincipalAcademicYears' },
        { icon: '🗓️', label: 'Events', colors: ['#EAB308', '#CA8A04'], route: 'PrincipalEvents' },
        { icon: '📈', label: 'Reports', colors: ['#14B8A6', '#0D9488'], route: 'PrincipalReports' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#451A03', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.orb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#F59E0B' }]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Principal Portal</Text>
                        <Text style={s.name}>Tana Hayk School</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <View style={s.logoutBlur}>
                            <Text style={s.logoutText}>Logout</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>🏫 School Overview</Text>
                {loading ? <ActivityIndicator color="#F59E0B" size="large" style={{ marginTop: 40 }} /> : (
                    <View style={s.statsRow}>
                        {[{ label: 'Students', val: stats.students, col: '#3B82F6' }, { label: 'Teachers', val: stats.teachers, col: '#10B981' }, { label: 'Parents', val: stats.parents, col: '#8B5CF6' }, { label: 'Total', val: stats.total, col: '#F59E0B' }].map((st, i) => (
                            <View key={i} style={s.statWrap}>
                                <View style={s.statCard}>
                                    <View style={[s.statInner, { borderTopColor: st.col }]}>
                                        <Text style={[s.statVal, { color: st.col }]}>{st.val}</Text>
                                        <Text style={s.statLbl}>{st.label}</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={s.sectionTitle}>⚡ Quick Access</Text>
                <View style={s.actionGrid}>
                    {actions.map(a => (
                        <TouchableOpacity key={a.label} style={s.actionButton} onPress={() => navigation.navigate(a.route)}>
                            <LinearGradient colors={a.colors} style={s.actionIconBox}><Text style={{ fontSize: 24 }}>{a.icon}</Text></LinearGradient>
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
    greeting: { color: '#FCD34D', fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 4 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 18 },
    statsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
    statWrap: { width: '47%', borderRadius: 20, overflow: 'hidden', marginBottom: 14, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    statCard: { backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)') },
    statInner: { padding: 20, alignItems: 'center', borderTopWidth: 3 },
    statVal: { fontSize: 30, fontWeight: '900' },
    statLbl: { color: colors.textMuted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 10, textAlign: 'center' },
});
