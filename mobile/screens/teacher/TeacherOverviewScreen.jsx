import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function TeacherOverviewScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: students = [], isLoading: loadingS } = useFetchData(['students'], '/students/');
    const { data: att = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const loading = loadingS || loadingA;

    if (loading) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#818CF8" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const classes = students.reduce((acc, st) => {
        const cls = st.assigned_class || 'Unassigned';
        acc[cls] = (acc[cls] || 0) + 1;
        return acc;
    }, {});

    const present = att.filter(a => a.status === 'PRESENT').length;
    const absent = att.filter(a => a.status === 'ABSENT').length;
    const attRate = att.length ? Math.round(present / att.length * 100) + '%' : '—';

    const statCards = [
        { label: 'Classes', value: Object.keys(classes).length, gradient: ['#8B5CF6', '#7C3AED'], emoji: '📚' },
        { label: 'Students', value: students.length, gradient: ['#6366F1', '#4F46E5'], emoji: '🎓' },
        { label: 'Att. Rate', value: attRate, gradient: ['#10B981', '#059669'], emoji: '✅' },
        { label: 'Absences', value: absent, gradient: ['#EF4444', '#DC2626'], emoji: '❌' },
    ];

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
                    <Text style={s.headerIcon}>📊</Text>
                    <Text style={s.headerTitle}>Teacher Overview</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Your daily class snapshot and vital statistics.</Text>

                <View style={s.statsGrid}>
                    {statCards.map(c => (
                        <LinearGradient key={c.label} colors={c.gradient} style={s.statCard}>
                            <Text style={s.statEmoji}>{c.emoji}</Text>
                            <Text style={s.statValue}>{c.value}</Text>
                            <Text style={s.statLabel}>{c.label}</Text>
                        </LinearGradient>
                    ))}
                </View>

                <Text style={s.sectionHeader}>📖 My Assigned Classes</Text>

                {Object.keys(classes).length === 0 ? (
                    <View style={s.empty}>
                        <Text style={s.emptyIcon}>📖</Text>
                        <Text style={s.emptyText}>No classes assigned</Text>
                    </View>
                ) : (
                    Object.entries(classes).map(([cls, count], i) => (
                        <View key={i} style={s.classCard}>
                            <BlurViewCompat intensity={25} tint="dark" style={s.classBlur}>
                                <View style={s.classRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={s.className}>{cls}</Text>
                                        <View style={s.activeBadge}>
                                            <Text style={s.activeBadgeText}>Active Class</Text>
                                        </View>
                                    </View>
                                    <View style={s.classCountBox}>
                                        <Text style={s.classCount}>{count}</Text>
                                        <Text style={s.classCountLabel}>Students</Text>
                                    </View>
                                </View>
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

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
    statCard: { width: (width - 50) / 2, borderRadius: 22, padding: 20, boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5, alignItems: 'center' },
    statEmoji: { fontSize: 24, marginBottom: 8 },
    statValue: { fontSize: 32, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
    statLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 },

    sectionHeader: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 16 },

    classCard: { borderRadius: 22, overflow: 'hidden', marginBottom: 12, boxShadow: '0px 4px 8px rgba(0,0,0,0.25)', elevation: 5 },
    classBlur: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    classRow: { flexDirection: 'row', alignItems: 'center' },
    className: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 6 },
    activeBadge: { alignSelf: 'flex-start', backgroundColor: '#6366F120', borderWidth: 1, borderColor: '#6366F140', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
    activeBadgeText: { color: '#818CF8', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    classCountBox: { width: 60, height: 60, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center' },
    classCount: { fontSize: 22, fontWeight: '900', color: '#818CF8' },
    classCountLabel: { fontSize: 8, fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },

    empty: { alignItems: 'center', marginTop: 60 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#64748B', fontSize: 16, fontWeight: '800' },
});
