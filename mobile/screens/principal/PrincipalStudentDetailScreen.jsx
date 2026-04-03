import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function PrincipalStudentDetailScreen({ navigation, route }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const studentId = route?.params?.studentId;

    const { data: student = null, isLoading: loadingS } = useFetchData(['studentDetail', studentId], `/students/${studentId}/`, { enabled: !!studentId });
    const { data: grades = [], isLoading: loadingG } = useFetchData(['studentGrades', studentId], '/academics/grades/', { enabled: !!studentId });
    const { data: attendance = [], isLoading: loadingA } = useFetchData(['studentAtt', studentId], '/academics/attendance/', { enabled: !!studentId });
    const { data: behavior = [], isLoading: loadingB } = useFetchData(['studentBeh', studentId], '/academics/behavior/', { enabled: !!studentId });

    const loading = loadingS || loadingG || loadingA || loadingB;

    if (loading) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#451A03', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#F59E0B" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const studentGrades = grades.filter(g => g.student === studentId || g.student === parseInt(studentId));
    const studentAtt = attendance.filter(a => a.student === studentId || a.student === parseInt(studentId));
    const studentBeh = behavior.filter(b => b.student === studentId || b.student === parseInt(studentId));

    const avgGrade = studentGrades.length ? (studentGrades.reduce((t, g) => t + parseFloat(g.score || 0), 0) / studentGrades.length).toFixed(1) : '—';
    const attRate = studentAtt.length ? Math.round(studentAtt.filter(a => a.status === 'PRESENT').length / studentAtt.length * 100) + '%' : '—';
    const absences = studentAtt.filter(a => a.status === 'ABSENT').length;

    const gradeColor = (score) => {
        const n = parseFloat(score);
        if (n >= 90) return '#10B981';
        if (n >= 70) return '#3B82F6';
        if (n >= 50) return '#F59E0B';
        return '#EF4444';
    };

    const sevColor = { LOW: '#10B981', MEDIUM: '#F59E0B', HIGH: '#EF4444' };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#451A03', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#F59E0B' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>🎓</Text>
                    <Text style={s.headerTitle}>Student Profile</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Profile Card */}
                <View style={s.profileCard}>
                    <LinearGradient colors={['#F59E0B', '#D97706']} style={s.profileGradient}>
                        <View style={s.avatarCircle}>
                            <Text style={s.avatarText}>
                                {(student?.first_name || student?.user?.first_name || '?')[0].toUpperCase()}
                            </Text>
                        </View>
                        <Text style={s.profileName}>
                            {[student?.first_name || student?.user?.first_name || '', student?.last_name || student?.user?.last_name || ''].filter(Boolean).join(' ')}
                        </Text>
                        <Text style={s.profileSub}>{student?.email || student?.user?.email || 'No email'}</Text>
                        <View style={s.profileStats}>
                            <View style={s.profileStat}>
                                <Text style={s.profileStatVal}>{avgGrade}</Text>
                                <Text style={s.profileStatLabel}>AVG GRADE</Text>
                            </View>
                            <View style={s.profileStatDivider} />
                            <View style={s.profileStat}>
                                <Text style={s.profileStatVal}>{attRate}</Text>
                                <Text style={s.profileStatLabel}>ATT. RATE</Text>
                            </View>
                            <View style={s.profileStatDivider} />
                            <View style={s.profileStat}>
                                <Text style={s.profileStatVal}>{absences}</Text>
                                <Text style={s.profileStatLabel}>ABSENCES</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </View>

                {/* Grades Section */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📖 Grade Records ({studentGrades.length})</Text>
                        {studentGrades.length === 0 ? (
                            <Text style={s.noDataText}>No grades recorded yet.</Text>
                        ) : studentGrades.slice(0, 10).map((g, i) => (
                            <View key={i} style={s.gradeRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={s.gradeSub}>{g.subject_name || g.subject}</Text>
                                    <Text style={s.gradeMeta}>{g.assessment_type || 'Grade'}</Text>
                                </View>
                                <View style={[s.scoreBox, { borderColor: gradeColor(g.score) + '40', backgroundColor: gradeColor(g.score) + '15' }]}>
                                    <Text style={[s.scoreText, { color: gradeColor(g.score) }]}>{parseFloat(g.score).toFixed(0)}%</Text>
                                </View>
                            </View>
                        ))}
                    </BlurViewCompat>
                </View>

                {/* Attendance Section */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Attendance ({studentAtt.length})</Text>
                        {studentAtt.length === 0 ? (
                            <Text style={s.noDataText}>No attendance records.</Text>
                        ) : (
                            <>
                                <View style={s.attSummary}>
                                    {[
                                        ['PRESENT', '#10B981', studentAtt.filter(a => a.status === 'PRESENT').length],
                                        ['ABSENT', '#EF4444', absences],
                                        ['LATE', '#F59E0B', studentAtt.filter(a => a.status === 'LATE').length],
                                    ].map(([status, color, count]) => (
                                        <View key={status} style={[s.attChip, { borderColor: color + '40', backgroundColor: color + '15' }]}>
                                            <Text style={[s.attChipCount, { color }]}>{count}</Text>
                                            <Text style={[s.attChipLabel, { color }]}>{status}</Text>
                                        </View>
                                    ))}
                                </View>
                                {studentAtt.slice(0, 5).map((a, i) => (
                                    <View key={i} style={s.attRow}>
                                        <Text style={s.attDate}>{a.date}</Text>
                                        <View style={[s.statusDot, { backgroundColor: a.status === 'PRESENT' ? '#10B981' : a.status === 'ABSENT' ? '#EF4444' : '#F59E0B' }]} />
                                        <Text style={s.attStatus}>{a.status}</Text>
                                    </View>
                                ))}
                            </>
                        )}
                    </BlurViewCompat>
                </View>

                {/* Behavior Section */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>⚠️ Behavior Notes ({studentBeh.length})</Text>
                        {studentBeh.length === 0 ? (
                            <Text style={s.noDataText}>No behavior incidents.</Text>
                        ) : studentBeh.slice(0, 5).map((b, i) => (
                            <View key={i} style={s.behRow}>
                                <View style={[s.sevStripe, { backgroundColor: sevColor[b.severity] || '#64748B' }]} />
                                <View style={{ flex: 1 }}>
                                    <Text style={s.behTitle}>{b.incident_type || b.type || 'Note'}</Text>
                                    <Text style={s.behDesc}>{b.description}</Text>
                                    <Text style={s.behDate}>{b.date}</Text>
                                </View>
                            </View>
                        ))}
                    </BlurViewCompat>
                </View>

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#F59E0B', fontSize: 20, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

    profileCard: { borderRadius: 26, overflow: 'hidden', marginBottom: 20, boxShadow: '0px 6px 12px rgba(0,0,0,0.35)', elevation: 8 },
    profileGradient: { padding: 24, alignItems: 'center' },
    avatarCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    avatarText: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
    profileName: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
    profileSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600', marginTop: 4, marginBottom: 16 },
    profileStats: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 18, padding: 14, gap: 0 },
    profileStat: { flex: 1, alignItems: 'center' },
    profileStatVal: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
    profileStatLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 8, fontWeight: '800', letterSpacing: 1.5, marginTop: 4 },
    profileStatDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 4 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },
    noDataText: { color: '#64748B', fontSize: 14, fontWeight: '600', textAlign: 'center', paddingVertical: 16 },

    gradeRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8 },
    gradeSub: { color: colors.text, fontWeight: '800', fontSize: 14 },
    gradeMeta: { color: '#64748B', fontSize: 10, fontWeight: '600', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
    scoreBox: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
    scoreText: { fontSize: 16, fontWeight: '900' },

    attSummary: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    attChip: { flex: 1, padding: 12, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
    attChipCount: { fontSize: 22, fontWeight: '900' },
    attChipLabel: { fontSize: 8, fontWeight: '800', letterSpacing: 1.5, marginTop: 2 },
    attRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.03)' },
    attDate: { color: '#94A3B8', fontSize: 12, fontWeight: '700', width: 90 },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    attStatus: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },

    behRow: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8, overflow: 'hidden' },
    sevStripe: { width: 4, borderRadius: 2, alignSelf: 'stretch' },
    behTitle: { color: colors.text, fontWeight: '800', fontSize: 14 },
    behDesc: { color: '#94A3B8', fontSize: 12, fontWeight: '500', marginTop: 4, lineHeight: 18 },
    behDate: { color: '#64748B', fontSize: 10, fontWeight: '700', marginTop: 6 },
});
