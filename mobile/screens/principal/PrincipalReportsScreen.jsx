import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function PrincipalReportsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: users = [], isLoading: loadingU } = useFetchData(['users'], '/users/list/');
    const { data: attendance = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: students = [], isLoading: loadingSt } = useFetchData(['students'], '/students/');
    const { data: subjects = [] } = useFetchData(['subjects'], '/academics/subjects/');

    const loading = loadingU || loadingA || loadingG || loadingSt;

    const stats = useMemo(() => {
        if (loading) return null;
        const total = users.length;
        const attRate = attendance.length ? Math.round(attendance.filter(a => a.status === 'PRESENT').length / attendance.length * 100) : 0;
        const avg = grades.length ? (grades.reduce((t, g) => t + parseFloat(g.score || 0), 0) / grades.length).toFixed(1) : '0';
        const male = students.filter(s => s.gender === 'M').length;
        const female = students.filter(s => s.gender === 'F').length;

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
            id, name: d.name, avg: (d.scores.reduce((a, b) => a + b, 0) / d.scores.length).toFixed(1)
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));
        const topPerformers = studentAvgs.slice(0, 5);
        const atRisk = studentAvgs.filter(s => parseFloat(s.avg) < 50).slice(0, 5);

        const subjectPerf = {};
        grades.forEach(g => {
            const sn = g.subject_name || g.subject;
            if (!subjectPerf[sn]) subjectPerf[sn] = { name: sn, scores: [] };
            subjectPerf[sn].scores.push(parseFloat(g.score || 0));
        });
        const subjectTable = Object.values(subjectPerf).map(sp => ({
            name: sp.name,
            avg: (sp.scores.reduce((a, b) => a + b, 0) / sp.scores.length).toFixed(1),
            count: sp.scores.length,
        })).sort((a, b) => parseFloat(b.avg) - parseFloat(a.avg));

        return { total, attRate, avg, male, female, totalStudents: students.length, gradeDist, topPerformers, atRisk, subjectTable, totalGrades: grades.length };
    }, [users, attendance, grades, students, loading]);

    if (loading || !stats) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#451A03', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#F59E0B" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const kpis = [
        { l: 'Users', v: stats.total, c: '#F59E0B', e: '👥' },
        { l: 'Students', v: stats.totalStudents, c: '#3B82F6', e: '🎓' },
        { l: 'Att Rate', v: stats.attRate + '%', c: '#10B981', e: '✅' },
        { l: 'Avg Grade', v: stats.avg + '%', c: '#8B5CF6', e: '🎯' },
    ];

    const ProgressBar = ({ pct, color }) => (
        <View style={s.barBg}>
            <View style={[s.barFill, { width: `${Math.min(pct, 100)}%`, backgroundColor: color }]} />
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#451A03', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#F59E0B' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📈</Text>
                    <Text style={s.headerTitle}>School Reports</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>School-wide analytics and performance metrics.</Text>

                {/* KPI Cards */}
                <View style={s.kpiRow}>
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

                {/* Grade Distribution */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Grade Distribution</Text>
                        {stats.gradeDist.map(gd => {
                            const pct = stats.totalGrades ? Math.round(gd.count / stats.totalGrades * 100) : 0;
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
                    </BlurViewCompat>
                </View>

                {/* Demographics */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📊 Demographics</Text>
                        <View style={s.demoRow}>
                            <View style={[s.demoCard, { borderColor: '#3B82F640', backgroundColor: '#3B82F610' }]}>
                                <Text style={[s.demoVal, { color: '#3B82F6' }]}>{stats.male}</Text>
                                <Text style={[s.demoLabel, { color: '#3B82F6' }]}>MALE</Text>
                            </View>
                            <View style={[s.demoCard, { borderColor: '#EC489940', backgroundColor: '#EC489910' }]}>
                                <Text style={[s.demoVal, { color: '#EC4899' }]}>{stats.female}</Text>
                                <Text style={[s.demoLabel, { color: '#EC4899' }]}>FEMALE</Text>
                            </View>
                        </View>
                    </BlurViewCompat>
                </View>

                {/* Subject Performance */}
                {stats.subjectTable.length > 0 && (
                    <View style={s.sectionCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.sectionTitle}>📖 Subject Performance</Text>
                            {stats.subjectTable.slice(0, 10).map((sp, i) => (
                                <View key={i} style={s.subjectRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.subjectName}>{sp.name}</Text>
                                        <Text style={s.subjectCount}>{sp.count} grades</Text>
                                    </View>
                                    <Text style={[s.subjectAvg, { color: parseFloat(sp.avg) >= 70 ? '#10B981' : parseFloat(sp.avg) >= 50 ? '#F59E0B' : '#EF4444' }]}>{sp.avg}%</Text>
                                </View>
                            ))}
                        </BlurViewCompat>
                    </View>
                )}

                {/* Top Performers */}
                {stats.topPerformers.length > 0 && (
                    <View style={s.sectionCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.sectionTitle}>🏆 Top Performers</Text>
                            {stats.topPerformers.map((tp, i) => (
                                <View key={tp.id} style={s.performerRow}>
                                    <View style={[s.rank, i < 3 && { backgroundColor: '#F59E0B20' }]}>
                                        <Text style={[s.rankText, i < 3 && { color: '#F59E0B' }]}>#{i + 1}</Text>
                                    </View>
                                    <Text style={s.performerName}>{tp.name}</Text>
                                    <Text style={[s.performerScore, { color: '#10B981' }]}>{tp.avg}%</Text>
                                </View>
                            ))}
                        </BlurViewCompat>
                    </View>
                )}

                {/* At-Risk */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>⚠️ At-Risk (Avg &lt; 50%)</Text>
                        {stats.atRisk.length === 0 ? (
                            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                                <Text style={{ fontSize: 36, marginBottom: 8 }}>🎉</Text>
                                <Text style={{ color: '#10B981', fontWeight: '900', fontSize: 16 }}>No at-risk students!</Text>
                            </View>
                        ) : stats.atRisk.map((ar) => (
                            <View key={ar.id} style={[s.performerRow, { borderColor: '#EF444420' }]}>
                                <View style={[s.rank, { backgroundColor: '#EF444420' }]}>
                                    <Text style={[s.rankText, { color: '#EF4444' }]}>!</Text>
                                </View>
                                <Text style={s.performerName}>{ar.name}</Text>
                                <Text style={[s.performerScore, { color: '#EF4444' }]}>{ar.avg}%</Text>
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
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 20, marginTop: 4 },

    kpiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    kpiCard: { width: (width - 56) / 2, borderRadius: 18, overflow: 'hidden', boxShadow: '0px 3px 6px rgba(0,0,0,0.2)', elevation: 4 },
    kpiBlur: { padding: 16, alignItems: 'center', backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    kpiValue: { fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
    kpiLabel: { fontSize: 9, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 2 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    barItem: { marginBottom: 12 },
    barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    barLabel: { color: '#94A3B8', fontSize: 12, fontWeight: '800' },
    barCount: { color: '#64748B', fontSize: 11, fontWeight: '700' },
    barBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 4 },

    demoRow: { flexDirection: 'row', gap: 12 },
    demoCard: { flex: 1, padding: 16, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
    demoVal: { fontSize: 26, fontWeight: '900' },
    demoLabel: { fontSize: 9, fontWeight: '900', letterSpacing: 2, marginTop: 4 },

    subjectRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8 },
    subjectName: { color: colors.text, fontWeight: '800', fontSize: 14 },
    subjectCount: { color: '#64748B', fontSize: 10, fontWeight: '600', marginTop: 2 },
    subjectAvg: { fontSize: 18, fontWeight: '900' },

    performerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 8 },
    rank: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
    rankText: { fontSize: 11, fontWeight: '900', color: '#64748B' },
    performerName: { flex: 1, color: colors.text, fontWeight: '800', fontSize: 14 },
    performerScore: { fontSize: 18, fontWeight: '900' },
});
