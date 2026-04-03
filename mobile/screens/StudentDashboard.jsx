import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function StudentDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: profile = { first_name: '', username: 'Student' } } = useFetchData(['profile'], '/users/profile/');
    const { data: attData = [], isLoading: loadA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: gradesData = [], isLoading: loadG } = useFetchData(['grades'], '/academics/grades/');
    const { data: annData = [], isLoading: loadAnn } = useFetchData(['announcements'], '/communication/announcements/');
    const loading = loadA || loadG || loadAnn;

    const absences = attData.filter(a => a.status === 'ABSENT').length;
    let avg = 'N/A';
    if (gradesData.length > 0) {
        const total = gradesData.reduce((acc, curr) => acc + parseFloat(curr.score), 0);
        avg = (total / gradesData.length).toFixed(1);
    }
    const stats = { absences, average: avg };
    const announcements = annData.slice(0, 3);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#2E1065', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, s.orb1]} />
            <View style={[s.ambientOrb, s.orb2]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Hello,</Text>
                        <Text style={s.name}>{profile.first_name || profile.username}</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <BlurViewCompat intensity={20} tint="light" style={s.logoutBlur}>
                            <Text style={s.logoutText}>Logout</Text>
                        </BlurViewCompat>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>âœ¨ My Performance</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#D946EF" style={{ marginTop: 40, transform: [{ scale: 1.5 }] }} />
                ) : (
                    <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('StudentGrades')} style={s.cardWrapper}>
                        <BlurViewCompat intensity={30} tint="dark" style={s.card}>
                            <LinearGradient colors={['rgba(217, 70, 239, 0.2)', 'transparent']} style={s.cardGradient}>
                                <View style={s.statsContainer}>
                                    <View style={s.statBox}>
                                        <Text style={s.statValue}>{stats.absences}</Text>
                                        <Text style={s.statLabel}>Absences</Text>
                                    </View>
                                    <View style={s.divider} />
                                    <View style={s.statBox}>
                                        <Text style={[s.statValue, { color: '#FBCFE8' }]}>{stats.average}</Text>
                                        <Text style={s.statLabel}>Current Average</Text>
                                    </View>
                                </View>
                                <View style={{ marginTop: 24, alignItems: 'center' }}>
                                    <View style={s.viewGradesBtn}>
                                        <Text style={s.viewGradesText}>Tap to view all grades â†’</Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        </BlurViewCompat>
                    </TouchableOpacity>
                )}

                <Text style={s.sectionTitle}>⚡ Quick Actions</Text>

                <View style={s.actionGrid}>
                    {[
                        { icon: '📊', label: 'Grades', colors: ['#D946EF', '#A21CAF'], route: 'StudentGrades' },
                        { icon: '📅', label: 'Attendance', colors: ['#3B82F6', '#1D4ED8'], route: 'StudentAttendance' },
                        { icon: '📣', label: 'News', colors: ['#8B5CF6', '#6D28D9'], route: 'StudentAnnouncements' },
                        { icon: '📆', label: 'Events', colors: ['#EC4899', '#BE185D'], route: 'Events' },
                        { icon: '💬', label: 'Messages', colors: ['#06B6D4', '#0891B2'], route: 'StudentMessages' },
                        { icon: 'âŒš', label: 'Timetable', colors: ['#F59E0B', '#D97706'], route: 'StudentTimetable' },
                        { icon: '📝', label: 'Exams', colors: ['#10B981', '#059669'], route: 'StudentExams' },
                        { icon: '📚', label: 'Library', colors: ['#F43F5E', '#BE123C'], route: 'StudentLibrary' },
                        { icon: 'âš–ï¸ ', label: 'Discipline', colors: ['#EF4444', '#B91C1C'], route: 'StudentDisciplinary' },
                        { icon: 'â­ ï¸ ', label: 'Behavior', colors: ['#10B981', '#047857'], route: 'StudentBehavior' }
                    ].map(({ icon, label, colors, route }) => (
                        <TouchableOpacity key={route} style={s.actionButton} onPress={() => navigation.navigate(route)}>
                            <LinearGradient colors={colors} style={s.actionIconBox}>
                                <Text style={s.actionIcon}>{icon}</Text>
                            </LinearGradient>
                            <Text style={s.actionLabel}>{label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={[s.header, { marginTop: 30, marginBottom: 16 }]}>
                    <Text style={[s.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Recent Announcements</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('StudentAnnouncements')}>
                        <Text style={s.viewAllTxt}>View All</Text>
                    </TouchableOpacity>
                </View>

                {loading ? null : announcements.length === 0 ? (
                    <View style={s.announcementCardWrapper}>
                        <BlurViewCompat intensity={20} tint="dark" style={s.announcementCard}>
                            <Text style={s.annDesc}>No announcements yet.</Text>
                        </BlurViewCompat>
                    </View>
                ) : (
                    announcements.map(ann => (
                        <View key={ann.id} style={s.announcementCardWrapper}>
                            <BlurViewCompat intensity={30} tint="dark" style={s.announcementCard}>
                                <View style={s.annBorderAccent} />
                                <Text style={s.annTitle}>{ann.title}</Text>
                                <Text style={s.annDesc} numberOfLines={2}>{ann.content}</Text>
                                <Text style={s.annDate}>{new Date(ann.created_at).toLocaleDateString()}</Text>
                            </BlurViewCompat>
                        </View>
                    ))
                )}

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15, filter: 'blur(50px)' },
    orb1: { top: -height * 0.1, right: -width * 0.2, backgroundColor: '#D946EF' },
    orb2: { bottom: height * 0.1, left: -width * 0.3, backgroundColor: '#8B5CF6' },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60 },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 , paddingRight: 55 },
    greeting: { color: '#E9D5FF', fontSize: 16, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 32, fontWeight: '900', marginTop: 4, letterSpacing: -0.5 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },

    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 20, letterSpacing: -0.5 },

    cardWrapper: { borderRadius: 32, overflow: 'hidden', boxShadow: '0px 10px 15px rgba(0,0,0,0.4)', elevation: 10, marginBottom: 30 },
    card: { flex: 1, backgroundColor: colors.border },
    cardGradient: { padding: 30 },
    statsContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
    statBox: { alignItems: 'center' },
    statValue: { fontSize: 42, fontWeight: '900', color: colors.text, textShadow: '0 0 15px #D946EF' },
    statLabel: { color: '#E9D5FF', fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 },
    divider: { width: 1, height: 50, backgroundColor: colors.border },
    viewGradesBtn: { backgroundColor: 'rgba(217, 70, 239, 0.15)', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(217, 70, 239, 0.3)' },
    viewGradesText: { color: '#FBCFE8', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionIcon: { fontSize: 28 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 11, textAlign: 'center' },

    viewAllTxt: { color: '#D946EF', fontWeight: '800', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },

    announcementCardWrapper: { borderRadius: 20, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    announcementCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'), position: 'relative' },
    annBorderAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#D946EF' },
    annTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 8, letterSpacing: -0.2 },
    annDesc: { color: '#CBD5E1', lineHeight: 22, fontSize: 14, fontWeight: '500' },
    annDate: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 12 },
});
