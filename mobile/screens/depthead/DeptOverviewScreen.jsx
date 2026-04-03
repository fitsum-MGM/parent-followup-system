import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function DeptOverviewScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: profile = {}, isLoading: loadingP } = useFetchData(['profile'], '/users/profile/');
    const { data: users = [], isLoading: loadingU } = useFetchData(['users'], '/users/list/');
    const { data: allSubjects = [], isLoading: loadingS } = useFetchData(['subjects'], '/academics/subjects/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: anns = [], isLoading: loadingA } = useFetchData(['announcements'], '/communication/announcements/');

    const loading = loadingP || loadingU || loadingS || loadingG || loadingA;

    if (loading) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#134E4A', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#14B8A6" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const dept = profile.department || 'Department';
    const teachers = users.filter(x => x.role === 'TEACHER');
    const subjects = profile.department ? allSubjects.filter(s => s.department === profile.department || !s.department) : allSubjects;
    const subjectNames = new Set(subjects.map(s => s.name));
    const deptGrades = grades.filter(g => subjectNames.has(g.subject || g.subject_name));
    const avg = deptGrades.length ? (deptGrades.reduce((s, g) => s + parseFloat(g.score || 0), 0) / deptGrades.length).toFixed(1) : '—';
    const failing = deptGrades.filter(g => parseFloat(g.score || 0) < 60).length;

    const kpis = [
        { label: 'Total Teachers', value: teachers.length, gradient: ['#14B8A6', '#0D9488'], emoji: '👨‍🏫' },
        { label: 'Subjects', value: subjects.length, gradient: ['#3B82F6', '#2563EB'], emoji: '📖' },
        { label: 'Avg Score', value: avg !== '—' ? avg + '%' : '—', gradient: ['#8B5CF6', '#7C3AED'], emoji: '🎯' },
        { label: 'Failing', value: failing, gradient: ['#EF4444', '#DC2626'], emoji: '⚠️' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#134E4A', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#14B8A6' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📊</Text>
                    <Text style={s.headerTitle}>{dept} Overview</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>High-level snapshot of your department's performance.</Text>

                {/* KPI Grid */}
                <View style={s.kpiGrid}>
                    {kpis.map(k => (
                        <LinearGradient key={k.label} colors={k.gradient} style={s.kpiCard}>
                            <Text style={s.kpiEmoji}>{k.emoji}</Text>
                            <Text style={s.kpiValue}>{k.value}</Text>
                            <Text style={s.kpiLabel}>{k.label}</Text>
                        </LinearGradient>
                    ))}
                </View>

                {/* Composition */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>👥 Department Composition</Text>
                        {[
                            ['Department Head', `${profile.first_name} ${profile.last_name}`],
                            ['Contact Email', profile.email],
                            ['Total Subjects', subjects.length],
                            ['Total Grade Records', deptGrades.length],
                        ].map(([label, value], i) => (
                            <View key={i} style={s.compRow}>
                                <Text style={s.compLabel}>{label}</Text>
                                <Text style={s.compValue}>{value}</Text>
                            </View>
                        ))}
                    </BlurViewCompat>
                </View>

                {/* Recent Announcements */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📢 Recent Announcements</Text>
                        {anns.length === 0 ? (
                            <View style={s.empty}>
                                <Text style={s.emptyEmoji}>📢</Text>
                                <Text style={s.emptyText}>No recent announcements.</Text>
                            </View>
                        ) : anns.slice(0, 3).map(a => (
                            <View key={a.id} style={s.annRow}>
                                <View style={s.annAccent} />
                                <View style={{ flex: 1 }}>
                                    <Text style={s.annTitle}>{a.title}</Text>
                                    <Text style={s.annContent} numberOfLines={2}>{a.content}</Text>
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
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 18, fontWeight: '900', color: colors.text, letterSpacing: -0.5, flexShrink: 1 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#14B8A6', fontSize: 20, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 20, marginTop: 4 },

    kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    kpiCard: { width: (width - 50) / 2, borderRadius: 22, padding: 20, alignItems: 'center', boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5 },
    kpiEmoji: { fontSize: 22, marginBottom: 8 },
    kpiValue: { fontSize: 30, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
    kpiLabel: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    compRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8 },
    compLabel: { color: '#94A3B8', fontSize: 13, fontWeight: '700' },
    compValue: { color: colors.text, fontSize: 14, fontWeight: '900', flexShrink: 1, textAlign: 'right', maxWidth: '50%' },

    annRow: { flexDirection: 'row', gap: 12, padding: 14, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, marginBottom: 8, overflow: 'hidden' },
    annAccent: { width: 4, borderRadius: 2, backgroundColor: '#F59E0B', alignSelf: 'stretch' },
    annTitle: { color: colors.text, fontWeight: '800', fontSize: 14, marginBottom: 4 },
    annContent: { color: '#94A3B8', fontSize: 12, fontWeight: '500', lineHeight: 18 },

    empty: { alignItems: 'center', paddingVertical: 20 },
    emptyEmoji: { fontSize: 36, marginBottom: 8 },
    emptyText: { color: '#64748B', fontSize: 14, fontWeight: '700' },
});
