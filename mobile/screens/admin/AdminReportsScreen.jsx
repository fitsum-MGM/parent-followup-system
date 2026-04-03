import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function AdminReportsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: users = [], isLoading: loadingU } = useFetchData(['users'], '/users/list/');
    const { data: attendance = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: behavior = [], isLoading: loadingB } = useFetchData(['behavior'], '/academics/behavior/');
    const { data: subjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: classrooms = [], isLoading: loadingC } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: students = [], isLoading: loadingSt } = useFetchData(['students'], '/students/');

    const loading = loadingU || loadingA || loadingG || loadingB || loadingS || loadingC || loadingSt;

    const analytics = useMemo(() => {
        if (loading) return null;
        const totalUsers = users.length;
        const activeUsers = users.filter(u => u.is_active).length;
        const suspendedUsers = users.filter(u => !u.is_active).length;
        const attRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100) : 0;
        const absentRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'ABSENT').length / attendance.length * 100) : 0;
        const lateRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'LATE').length / attendance.length * 100) : 0;
        const avgGrade = grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score || 0), 0) / grades.length).toFixed(1) : '0';
        const maxGrade = grades.length ? Math.max(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';
        const minGrade = grades.length ? Math.min(...grades.map(g => parseFloat(g.score || 0))).toFixed(1) : '0';

        const allRoles = ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD', 'TEACHER', 'LIBRARIAN', 'REGISTRAR', 'PARENT', 'STUDENT'];
        const roleBreakdown = allRoles.map(r => ({ role: r, count: users.filter(u => u.role === r).length })).filter(r => r.count > 0);

        const gradeRanges = [
            { label: 'A (90-100)', min: 90, max: 100, color: '#10B981' },
            { label: 'B (80-89)', min: 80, max: 89, color: '#3B82F6' },
            { label: 'C (70-79)', min: 70, max: 79, color: '#8B5CF6' },
            { label: 'D (60-69)', min: 60, max: 69, color: '#F59E0B' },
            { label: 'F (0-59)', min: 0, max: 59, color: '#EF4444' },
        ];
        const gradeDist = gradeRanges.map(r => ({
            ...r, count: grades.filter(g => { const sc = parseFloat(g.score || 0); return sc >= r.min && sc <= r.max; }).length,
        }));

        const studentMap = {};
        grades.forEach(g => {
            const id = g.student;
            if (!studentMap[id]) studentMap[id] = { name: g.student_name || `Student #${id}`, scores: [] };
            studentMap[id].scores.push(parseFloat(g.score || 0));
        });
        const studentAvgs = Object.entries(studentMap).map(([id, d]) => ({
            id, name: d.name, avg: (d.scores.reduce((a, b) => a + b, 0) / d.scores.length).toFixed(1), subjects: d.scores.length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));
        const topPerformers = studentAvgs.slice(0, 5);
        const atRisk = studentAvgs.filter(s => parseFloat(s.avg) < 50).slice(0, 5);

        const maleStudents = students.filter(s => s.gender === 'M').length;
        const femaleStudents = students.filter(s => s.gender === 'F').length;

        return { totalUsers, activeUsers, suspendedUsers, attRate, absentRate, lateRate, avgGrade, maxGrade, minGrade, roleBreakdown, gradeDist, topPerformers, atRisk, maleStudents, femaleStudents, totalStudents: students.length, totalGrades: grades.length, totalBehavior: behavior.length, totalSubjects: subjects.length, totalClassrooms: classrooms.length, totalAttendance: attendance.length };
    }, [users, attendance, grades, behavior, subjects, classrooms, students, loading]);

    if (loading || !analytics) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#818CF8" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const kpis = [
        { l: 'Users', v: analytics.totalUsers, c: '#6366F1', e: '👥' },
        { l: 'Active', v: analytics.activeUsers, c: '#10B981', e: '✅' },
        { l: 'Students', v: analytics.totalStudents, c: '#3B82F6', e: '🎓' },
        { l: 'Att Rate', v: analytics.attRate + '%', c: '#14B8A6', e: '📊' },
        { l: 'Avg Grade', v: analytics.avgGrade + '%', c: '#8B5CF6', e: '🎯' },
        { l: 'Behavior', v: analytics.totalBehavior, c: '#F59E0B', e: '⚠️' },
    ];

    const roleColors = { ADMIN: '#EF4444', PRINCIPAL: '#A855F7', DEPARTMENT_HEAD: '#F59E0B', TEACHER: '#6366F1', LIBRARIAN: '#14B8A6', REGISTRAR: '#0EA5E9', PARENT: '#10B981', STUDENT: '#3B82F6' };

    const ProgressBar = ({ pct, color }) => (
        <View style={s.barBg}>
            <View style={[s.barFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: color }]} />
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#6366F1' }]} />
            <View style={[s.ambientOrb, { bottom: -height * 0.15, right: -width * 0.15, backgroundColor: '#A855F7' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📈</Text>
                    <Text style={s.headerTitle}>System Reports</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Deep analytics across the school platform.</Text>

                {/* KPI Grid */}
                <View style={s.kpiGrid}>
                    {kpis.map(k => (
                        <View key={k.l} style={s.kpiCard}>
                            <BlurViewCompat intensity={20} tint="dark" style={s.kpiBlur}>
                                <Text style={{ fontSize: 16, marginBottom: 4 }}>{k.e}</Text>
                                <Text style={[s.kpiValue, { color: k.c }]}>{k.v}</Text>
                                <Text style={s.kpiLabel}>{k.l}</Text>
                            </BlurViewCompat>
                        </View>
                    ))}
                </View>

                {/* Role Breakdown */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>👥 User Role Breakdown</Text>
                        {analytics.roleBreakdown.map(rb => {
                            const pct = analytics.totalUsers ? Math.round(rb.count / analytics.totalUsers * 100) : 0;
                            return (
                                <View key={rb.role} style={s.barItem}>
                                    <View style={s.barLabelRow}>
                                        <Text style={s.barLabel}>{rb.role.replace('_', ' ')}</Text>
                                        <Text style={s.barCount}>{rb.count} ({pct}%)</Text>
                                    </View>
                                    <ProgressBar pct={pct} color={roleColors[rb.role] || '#64748B'} />
                                </View>
                            );
                        })}
                    </BlurViewCompat>
                </View>

                {/* Attendance Breakdown */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Attendance Breakdown</Text>
                        {[
                            ['PRESENT', analytics.attRate, '#10B981'],
                            ['ABSENT', analytics.absentRate, '#EF4444'],
                            ['LATE', analytics.lateRate, '#F59E0B'],
                        ].map(([status, pct, color]) => (
                            <View key={status} style={s.barItem}>
                                <View style={s.barLabelRow}>
                                    <View style={[s.attBadge, { borderColor: color + '40', backgroundColor: color + '15' }]}>
                                        <Text style={[s.attBadgeText, { color }]}>{status}</Text>
                                    </View>
                                    <Text style={s.barCount}>{attendance.filter(a => a.status === status).length} ({pct}%)</Text>
                                </View>
                                <ProgressBar pct={pct} color={color} />
                            </View>
                        ))}
                        <View style={s.divider} />
                        <View style={s.totalRow}>
                            <Text style={s.totalLabel}>Total Records</Text>
                            <Text style={s.totalValue}>{analytics.totalAttendance}</Text>
                        </View>
                    </BlurViewCompat>
                </View>

                {/* Grade Distribution */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Grade Distribution</Text>
                        {analytics.gradeDist.map(gd => {
                            const pct = analytics.totalGrades ? Math.round(gd.count / analytics.totalGrades * 100) : 0;
                            return (
                                <View key={gd.label} style={s.barItem}>
                                    <View style={s.barLabelRow}>
                                        <Text style={s.barLabel}>{gd.label}</Text>
                                        <Text style={s.barCount}>{gd.count} ({pct}%)</Text>
                                    </View>
                                    <ProgressBar pct={pct} color={gd.color} />
                                </View>
                            );
                        })}
                        <View style={s.divider} />
                        <View style={s.statsRow3}>
                            <View style={s.stat3}><Text style={[s.stat3Val, { color: '#10B981' }]}>{analytics.maxGrade}%</Text><Text style={s.stat3Label}>Highest</Text></View>
                            <View style={s.stat3}><Text style={[s.stat3Val, { color: '#8B5CF6' }]}>{analytics.avgGrade}%</Text><Text style={s.stat3Label}>Average</Text></View>
                            <View style={s.stat3}><Text style={[s.stat3Val, { color: '#EF4444' }]}>{analytics.minGrade}%</Text><Text style={s.stat3Label}>Lowest</Text></View>
                        </View>
                    </BlurViewCompat>
                </View>

                {/* Demographics */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Student Demographics</Text>
                        <View style={s.demographRow}>
                            <View style={[s.demographCard, { borderColor: '#3B82F640', backgroundColor: '#3B82F610' }]}>
                                <Text style={[s.demographVal, { color: '#3B82F6' }]}>{analytics.maleStudents}</Text>
                                <Text style={[s.demographLabel, { color: '#3B82F6' }]}>MALE</Text>
                            </View>
                            <View style={[s.demographCard, { borderColor: '#EC489940', backgroundColor: '#EC489910' }]}>
                                <Text style={[s.demographVal, { color: '#EC4899' }]}>{analytics.femaleStudents}</Text>
                                <Text style={[s.demographLabel, { color: '#EC4899' }]}>FEMALE</Text>
                            </View>
                        </View>
                        {analytics.totalStudents > 0 && (
                            <View style={s.genderBar}>
                                <View style={[s.genderFill, { flex: analytics.maleStudents, backgroundColor: '#3B82F6' }]} />
                                <View style={[s.genderFill, { flex: analytics.femaleStudents, backgroundColor: '#EC4899' }]} />
                            </View>
                        )}
                    </BlurViewCompat>
                </View>

                {/* Top Performers */}
                {analytics.topPerformers.length > 0 && (
                    <View style={s.sectionCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.sectionTitle}>🏆 Top Performers</Text>
                            {analytics.topPerformers.map((tp, i) => (
                                <View key={tp.id} style={s.performerRow}>
                                    <View style={[s.rankCircle, i < 3 && { backgroundColor: '#F59E0B20' }]}>
                                        <Text style={[s.rankText, i < 3 && { color: '#F59E0B' }]}>#{i + 1}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.performerName}>{tp.name}</Text>
                                        <Text style={s.performerSub}>{tp.subjects} subjects</Text>
                                    </View>
                                    <Text style={[s.performerScore, { color: '#10B981' }]}>↑ {tp.avg}%</Text>
                                </View>
                            ))}
                        </BlurViewCompat>
                    </View>
                )}

                {/* At-Risk */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>⚠️ At-Risk Students (Avg &lt; 50%)</Text>
                        {analytics.atRisk.length === 0 ? (
                            <View style={s.noRisk}>
                                <Text style={s.noRiskEmoji}>🎉</Text>
                                <Text style={s.noRiskText}>No at-risk students!</Text>
                                <Text style={s.noRiskSub}>All above 50% threshold.</Text>
                            </View>
                        ) : analytics.atRisk.map((ar, i) => (
                            <View key={ar.id} style={[s.performerRow, { borderColor: '#EF444420' }]}>
                                <View style={[s.rankCircle, { backgroundColor: '#EF444420' }]}>
                                    <Text style={[s.rankText, { color: '#EF4444' }]}>!</Text>
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={s.performerName}>{ar.name}</Text>
                                    <Text style={s.performerSub}>{ar.subjects} subjects</Text>
                                </View>
                                <Text style={[s.performerScore, { color: '#EF4444' }]}>↓ {ar.avg}%</Text>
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
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#818CF8', fontSize: 20, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 20, marginTop: 4 },

    kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    kpiCard: { width: (width - 56) / 3, borderRadius: 18, overflow: 'hidden', boxShadow: '0px 3px 6px rgba(0,0,0,0.2)', elevation: 4 },
    kpiBlur: { padding: 14, alignItems: 'center', backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    kpiValue: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
    kpiLabel: { fontSize: 8, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 2 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    barItem: { marginBottom: 12 },
    barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    barLabel: { color: '#94A3B8', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
    barCount: { color: '#64748B', fontSize: 11, fontWeight: '700' },
    barBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 4 },

    attBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, borderWidth: 1 },
    attBadgeText: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },

    divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 12 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
    totalLabel: { color: '#64748B', fontSize: 12, fontWeight: '600' },
    totalValue: { color: colors.text, fontSize: 14, fontWeight: '900' },

    statsRow3: { flexDirection: 'row', justifyContent: 'space-around' },
    stat3: { alignItems: 'center' },
    stat3Val: { fontSize: 18, fontWeight: '900' },
    stat3Label: { fontSize: 9, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 2 },

    demographRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    demographCard: { flex: 1, padding: 16, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
    demographVal: { fontSize: 26, fontWeight: '900' },
    demographLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 2, marginTop: 4 },
    genderBar: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden' },
    genderFill: { height: '100%' },

    performerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 8 },
    rankCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
    rankText: { fontSize: 11, fontWeight: '900', color: '#64748B' },
    performerName: { fontSize: 14, fontWeight: '800', color: colors.text },
    performerSub: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 },
    performerScore: { fontSize: 18, fontWeight: '900' },

    noRisk: { alignItems: 'center', paddingVertical: 20 },
    noRiskEmoji: { fontSize: 40, marginBottom: 8 },
    noRiskText: { color: '#10B981', fontSize: 16, fontWeight: '900' },
    noRiskSub: { color: '#64748B', fontSize: 12, fontWeight: '600', marginTop: 4 },
});
