import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function TeacherDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: profile = { first_name: '', last_name: '', username: 'Teacher' } } = useFetchData(['profile'], '/users/profile/');
    const { data: students = [], isLoading: loading } = useFetchData(['students'], '/students/');
    const uniqueClasses = new Set(students.map(st => st.assigned_class || 'Unassigned'));
    const stats = { totalStudents: students.length, classesCount: uniqueClasses.size };

    const actions = [
        { icon: '📊', label: 'Overview', colors: ['#1D4ED8', '#1E40AF'], route: 'TeacherOverview' },
        { icon: '🎓', label: 'Students', colors: ['#F43F5E', '#BE123C'], route: 'TeacherStudents' },
        { icon: '📅', label: 'Attendance', colors: ['#3B82F6', '#1D4ED8'], route: 'TeacherAttendance' },
        { icon: '📊', label: 'Grades', colors: ['#8B5CF6', '#6D28D9'], route: 'TeacherGrades' },
        { icon: '🛑', label: 'Behavior', colors: ['#F59E0B', '#D97706'], route: 'TeacherBehavior' },
        { icon: '💬', label: 'Messages', colors: ['#06B6D4', '#0891B2'], route: 'TeacherMessages' },
        { icon: '🗓️', label: 'Events', colors: ['#10B981', '#059669'], route: 'TeacherEvents' },
        { icon: '🕐', label: 'Timetable', colors: ['#A855F7', '#7E22CE'], route: 'TeacherTimetable' },
        { icon: '📝', label: 'Exams', colors: ['#F97316', '#C2410C'], route: 'TeacherExams' },
        { icon: '⚖️', label: 'Discipline', colors: ['#EF4444', '#B91C1C'], route: 'TeacherDisciplinary' },
        { icon: '📢', label: 'Announce', colors: ['#6366F1', '#4338CA'], route: 'TeacherAnnouncements' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={theme === 'dark' ? ['#0F172A', '#1E293B'] : ['#f8fafc', '#f1f5f9']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, s.orb1]} />
            <View style={[s.ambientOrb, s.orb2]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Teacher Portal</Text>
                        <Text style={s.name}>{profile.first_name ? `${profile.first_name} ${profile.last_name}` : profile.username}</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <BlurViewCompat intensity={20} tint="light" style={s.logoutBlur}>
                            <Text style={s.logoutText}>Profile</Text>
                        </BlurViewCompat>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>📋 Overview</Text>

                {loading ? (
                    <ActivityIndicator color="#3B82F6" size="large" style={{ marginTop: 40, transform: [{ scale: 1.5 }] }} />
                ) : (
                    <View style={s.statsRow}>
                        {[
                            { label: 'My Classes', val: stats.classesCount, color: '#3B82F6' },
                            { label: 'Total Students', val: stats.totalStudents, color: '#8B5CF6' },
                        ].map((stat, idx) => (
                            <View key={idx} style={s.statCardWrapper}>
                                <BlurViewCompat intensity={30} tint="dark" style={s.statCard}>
                                    <View style={[s.statCardInner, { borderTopColor: stat.color }]}>
                                        <Text style={[s.statVal, { color: stat.color }]}>{stat.val}</Text>
                                        <Text style={s.statLbl}>{stat.label}</Text>
                                    </View>
                                </BlurViewCompat>
                            </View>
                        ))}
                    </View>
                )}

                <Text style={s.sectionTitle}>⚡ Quick Actions</Text>

                <View style={s.actionGrid}>
                    {actions.map(({ icon, label, colors: c, route }) => (
                        <TouchableOpacity key={route} style={s.actionButton} onPress={() => navigation.navigate(route)}>
                            <LinearGradient colors={c} style={s.actionIconBox} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                                <Text style={s.actionIcon}>{icon}</Text>
                            </LinearGradient>
                            <Text style={s.actionLabel}>{label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },
    orb1: { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#3B82F6' },
    orb2: { bottom: height * 0.2, right: -width * 0.3, backgroundColor: '#8B5CF6' },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60 },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 , paddingRight: 55 },
    greeting: { color: '#93C5FD', fontSize: 14, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 28, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },

    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 20, letterSpacing: -0.5 },

    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    statCardWrapper: { width: '47%', borderRadius: 24, overflow: 'hidden', boxShadow: '0px 10px 15px rgba(0,0,0,0.3)', elevation: 10 },
    statCard: { flex: 1, backgroundColor: colors.border },
    statCardInner: { paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center', borderTopWidth: 4 },
    statVal: { fontSize: 42, fontWeight: '900', marginBottom: 6 },
    statLbl: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionIcon: { fontSize: 28 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 12, textAlign: 'center' },
});
