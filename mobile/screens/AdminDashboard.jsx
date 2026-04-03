import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useLanguage } from '../i18n';
import { useTheme } from '../ThemeContext';
const { width, height } = Dimensions.get('window');

export default function AdminDashboard({ navigation }) {
    const { data: profile = { first_name: '', last_name: '', username: 'Admin' } } = useFetchData(['profile'], '/users/profile/');
    const { data: users = [], isLoading: loading } = useFetchData(['users'], '/users/list/');
    const stats = {
        totalUsers: users.length,
        teachers: users.filter(u => u.role === 'TEACHER').length,
        students: users.filter(u => u.role === 'STUDENT').length,
        parents: users.filter(u => u.role === 'PARENT').length,
    };

    const { t } = useLanguage();
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const actions = [
        { icon: '📊', label: 'Overview', colors: ['#312E81', '#1E1B4B'], route: 'AdminOverview' },
        { icon: '👥', label: t('users') || 'Staff', colors: ['#4F46E5', '#3730A3'], route: 'AdminUsers' },
        { icon: '🎓', label: 'Students', colors: ['#3B82F6', '#1D4ED8'], route: 'AdminStudents' },
        { icon: '🏫', label: 'Classes', colors: ['#06B6D4', '#0891B2'], route: 'AdminClassrooms' },
        { icon: '📚', label: 'Subjects', colors: ['#10B981', '#059669'], route: 'AdminSubjects' },
        { icon: '📅', label: 'Timetable', colors: ['#8B5CF6', '#6D28D9'], route: 'AdminTimetable' },
        { icon: '✅', label: 'Attendance', colors: ['#F59E0B', '#D97706'], route: 'AdminAttendance' },
        { icon: '📈', label: 'Grades', colors: ['#EC4899', '#BE185D'], route: 'AdminGrades' },
        { icon: '🛑', label: 'Behavior', colors: ['#EF4444', '#B91C1C'], route: 'AdminBehavior' },
        { icon: '⚖️', label: 'Discipline', colors: ['#991B1B', '#7F1D1D'], route: 'AdminDisciplinary' },
        { icon: '📢', label: t('announcements') || 'Announce', colors: ['#A855F7', '#7E22CE'], route: 'AdminAnnouncements' },
        { icon: '🗓️', label: 'Events', colors: ['#EAB308', '#CA8A04'], route: 'AdminEvents' },
        { icon: '📝', label: 'Exams', colors: ['#F97316', '#C2410C'], route: 'AdminExams' },
        { icon: '📋', label: 'Reports', colors: ['#0EA5E9', '#0369A1'], route: 'AdminReports' },
        { icon: '📅', label: 'Acad. Years', colors: ['#14B8A6', '#0D9488'], route: 'AdminAcademicYears' },
    ];

    return (
        <View style={[s.container, { backgroundColor: colors.background }]}>
            {theme === 'dark' && (
                <>
                    <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                    <View style={[s.ambientOrb, s.orb1]} />
                    <View style={[s.ambientOrb, s.orb2]} />
                </>
            )}

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={s.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={[s.greeting, { color: colors.primary }]}>{t('admin_portal')}</Text>
                        <Text style={[s.name, { color: colors.text }]}>{profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}</Text>
                    </View>
                    <TouchableOpacity style={[s.logoutBtn, { backgroundColor: colors.surfaceHighlight }]} onPress={() => navigation.navigate('Profile')}>
                        <View style={s.logoutBlur}>
                            <Text style={s.logoutText}>👤 Profile</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <Text style={[s.sectionTitle, { color: colors.text }]}>📊 {t('admin_overview')}</Text>

                {loading ? (
                    <ActivityIndicator color={colors.primary} size="large" style={{ marginTop: 40, transform: [{ scale: 1.5 }] }} />
                ) : (
                    <View style={s.statsGrid}>
                        {[
                            { value: stats.totalUsers, label: t('total_users') || 'Total Users', color: '#4F46E5' },
                            { value: stats.teachers, label: t('total_teachers') || 'Teachers', color: '#8B5CF6' },
                            { value: stats.students, label: t('total_students') || 'Students', color: '#3B82F6' },
                            { value: stats.parents, label: t('total_parents') || 'Parents', color: '#10B981' },
                        ].map(stat => (
                            <View key={stat.label} style={[s.statCardWrapper, { elevation: theme === 'dark' ? 10 : 2 }]}>
                                <View style={[s.statCard, { backgroundColor: colors.surface }]}>
                                    <View style={[s.statCardInner, { borderTopColor: stat.color }]}>
                                        <Text style={[s.statVal, { color: stat.color, textShadow: theme === 'dark' ? `0 0 10px ${stat.color}` : 'none' }]}>{stat.value}</Text>
                                        <Text style={[s.statLbl, { color: colors.textMuted }]}>{stat.label}</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={[s.sectionTitle, { color: colors.text }]}>⚡ {t('quick_actions')}</Text>

                <View style={s.actionGrid}>
                    {actions.map(({ icon, label, colors: cList, route }) => (
                        <TouchableOpacity key={route} style={s.actionButton} onPress={() => navigation.navigate(route)}>
                            <LinearGradient colors={cList} style={s.actionIconBox} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                                <Text style={s.actionIcon}>{icon}</Text>
                            </LinearGradient>
                            <Text style={[s.actionLabel, { color: colors.text }]}>{label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1 },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },
    orb1: { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#4F46E5' },
    orb2: { bottom: height * 0.2, right: -width * 0.3, backgroundColor: '#8B5CF6' },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 70, paddingBottom: 40 },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 },
    greeting: { fontSize: 14, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    name: { fontSize: 28, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10 },
    logoutText: { color: colors.textMuted, fontWeight: '800', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },

    sectionTitle: { fontSize: 20, fontWeight: '900', marginTop: 10, marginBottom: 20, letterSpacing: -0.5 },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 30 },
    statCardWrapper: { width: '47%', marginBottom: 16, borderRadius: 24, overflow: 'hidden', boxShadow: '0px 10px 15px rgba(0,0,0,0.3)', elevation: 10 },
    statCard: { flex: 1, backgroundColor: colors.border },
    statCardInner: { paddingVertical: 24, paddingHorizontal: 16, alignItems: 'center', borderTopWidth: 4 },
    statVal: { fontSize: 36, fontWeight: '900', marginBottom: 6 },
    statLbl: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionIcon: { fontSize: 28 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 11, textAlign: 'center' },
});
