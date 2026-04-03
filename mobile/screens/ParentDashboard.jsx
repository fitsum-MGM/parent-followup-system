import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function ParentDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: profile = { first_name: '', last_name: '', username: 'Parent' } } = useFetchData(['profile'], '/users/profile/');
    const { data: attData = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: gradesData = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const loading = loadingA || loadingG;

    const presents = attData.filter(a => a.status === 'PRESENT').length;
    const rate = attData.length ? ((presents / attData.length) * 100).toFixed(0) + '%' : 'â€”';
    const absences = attData.filter(a => a.status === 'ABSENT').length;
    let avg = 'â€”';
    if (gradesData.length) {
        avg = (gradesData.reduce((acc, g) => acc + parseFloat(g.score), 0) / gradesData.length).toFixed(1) + '%';
    }
    const stats = { attendanceRate: rate, avgGrade: avg, absences, totalGrades: gradesData.length };

    const actions = [
        { icon: '📅', label: 'Attendance', colors: ['#10B981', '#047857'], route: 'ParentAttendance' },
        { icon: '📊', label: 'Grades', colors: ['#3B82F6', '#1D4ED8'], route: 'ParentGrades' },
        { icon: '📝', label: 'Behavior', colors: ['#F59E0B', '#B45309'], route: 'ParentNotes' },
        { icon: '💬', label: 'Messages', colors: ['#EC4899', '#BE185D'], route: 'ParentMessages' },
        { icon: '📆', label: 'Events', colors: ['#8B5CF6', '#6D28D9'], route: 'Events' },
        { icon: 'âŒš', label: 'Timetable', colors: ['#14B8A6', '#0F766E'], route: 'ParentTimetable' },
        { icon: '📋', label: 'Exams', colors: ['#8B5CF6', '#6D28D9'], route: 'ParentExams' },
        { icon: 'âš–ï¸ ', label: 'Discipline', colors: ['#EF4444', '#B91C1C'], route: 'ParentDisciplinary' },
        { icon: '📚', label: 'Library', colors: ['#F43F5E', '#BE123C'], route: 'ParentLibrary' },
        { icon: '📣', label: 'News', colors: ['#EC4899', '#BE185D'], route: 'ParentAnnouncements' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#064E3B', '#022C22']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, s.orb1]} />
            <View style={[s.ambientOrb, s.orb2]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Welcome back,</Text>
                        <Text style={s.name}>{profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <BlurViewCompat intensity={20} tint="light" style={s.logoutBlur}>
                            <Text style={s.logoutText}>Logout</Text>
                        </BlurViewCompat>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>📈 Child Performance</Text>

                {loading ? (
                    <ActivityIndicator color="#10B981" style={{ marginTop: 40, transform: [{ scale: 1.5 }] }} />
                ) : (
                    <View style={s.statsGrid}>
                        {[
                            { label: 'Attendance Rate', val: stats.attendanceRate, color: '#10B981' },
                            { label: 'Average Grade', val: stats.avgGrade, color: '#3B82F6' },
                            { label: 'Absences', val: stats.absences, color: '#EF4444' },
                            { label: 'Grades Posted', val: stats.totalGrades, color: '#8B5CF6' }
                        ].map((stat, idx) => (
                            <View key={idx} style={s.statCardWrapper}>
                                <BlurViewCompat intensity={30} tint="dark" style={s.statCard}>
                                    <View style={[s.statCardInner, { borderTopColor: stat.color }]}>
                                        <Text style={[s.statVal, { color: stat.color, textShadow: `0 0 10px ${stat.color}` }]}>{stat.val}</Text>
                                        <Text style={s.statLbl}>{stat.label}</Text>
                                    </View>
                                </BlurViewCompat>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={s.sectionTitle}>⚡ Quick Access</Text>

                <View style={s.actionGrid}>
                    {actions.map(({ icon, label, colors, route }) => (
                        <TouchableOpacity key={route} style={s.actionButton} onPress={() => navigation.navigate(route)}>
                            <LinearGradient colors={colors} style={s.actionIconBox} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                                <Text style={s.actionIcon}>{icon}</Text>
                            </LinearGradient>
                            <Text style={s.actionLabel}>{label}</Text>
                            <Text style={s.actionArrow}>View â†’</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: '#022C22' },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15, filter: 'blur(50px)' },
    orb1: { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#10B981' },
    orb2: { bottom: height * 0.2, right: -width * 0.3, backgroundColor: '#059669' },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60 },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 , paddingRight: 55 },
    greeting: { color: '#6EE7B7', fontSize: 16, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 32, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },

    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 20, letterSpacing: -0.5 },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 30 },
    statCardWrapper: { width: '47%', marginBottom: 16, borderRadius: 24, overflow: 'hidden', boxShadow: '0px 10px 15px rgba(0,0,0,0.3)', elevation: 10 },
    statCard: { flex: 1, backgroundColor: colors.border },
    statCardInner: { paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center', borderTopWidth: 4, borderTopColor: '#10B981' },
    statVal: { fontSize: 36, fontWeight: '900', marginBottom: 6 },
    statLbl: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, textAlign: 'center' },

    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionIcon: { fontSize: 28 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 11, textAlign: 'center', marginBottom: 4 },
    actionArrow: { color: '#10B981', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 }
});
