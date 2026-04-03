import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function AdminOverviewScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: users = [], isLoading: loadingU } = useFetchData(['users'], '/users/list/');
    const { data: att = [], isLoading: loadingA } = useFetchData(['attendance'], '/academics/attendance/');
    const { data: grades = [], isLoading: loadingG } = useFetchData(['grades'], '/academics/grades/');
    const { data: behavior = [], isLoading: loadingB } = useFetchData(['behavior'], '/academics/behavior/');

    const loading = loadingU || loadingA || loadingG || loadingB;

    if (loading) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#818CF8" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const stats = {
        total: users.length,
        teachers: users.filter(x => x.role === 'TEACHER').length,
        students: users.filter(x => x.role === 'STUDENT').length,
        parents: users.filter(x => x.role === 'PARENT').length,
        attRate: att.length ? Math.round(att.filter(x => x.status === 'PRESENT').length / att.length * 100) + '%' : '—',
        avgGrade: grades.length ? (grades.reduce((s, g) => s + parseFloat(g.score), 0) / grades.length).toFixed(1) + '%' : '—',
        behaviorCount: behavior.length,
    };

    const cards = [
        { label: 'Total Users', value: stats.total, emoji: '👥', gradient: ['#6366F1', '#4F46E5'] },
        { label: 'Teachers', value: stats.teachers, emoji: '👨‍🏫', gradient: ['#8B5CF6', '#7C3AED'] },
        { label: 'Students', value: stats.students, emoji: '🎓', gradient: ['#3B82F6', '#2563EB'] },
        { label: 'Parents', value: stats.parents, emoji: '👨‍👩‍👧', gradient: ['#10B981', '#059669'] },
        { label: 'Att. Rate', value: stats.attRate, emoji: '📊', gradient: ['#F59E0B', '#D97706'] },
        { label: 'Avg Grade', value: stats.avgGrade, emoji: '📖', gradient: ['#64748B', '#475569'] },
        { label: 'Behavior', value: stats.behaviorCount, emoji: '⚠️', gradient: ['#F97316', '#EA580C'] },
    ];

    const recent = [...users].reverse().slice(0, 5);
    const roleBadge = (role) => {
        const map = { ADMIN: '#EF4444', TEACHER: '#8B5CF6', STUDENT: '#3B82F6', PARENT: '#10B981', PRINCIPAL: '#F59E0B', DEPARTMENT_HEAD: '#F97316', LIBRARIAN: '#06B6D4', REGISTRAR: '#EC4899' };
        return map[role] || '#64748B';
    };

    const quickActions = [
        { label: 'Manage Users', emoji: '👥', screen: 'AdminUsers', color: '#6366F1' },
        { label: 'Student Profiles', emoji: '🎓', screen: 'AdminStudents', color: '#3B82F6' },
        { label: 'Announcements', emoji: '📢', screen: 'AdminAnnouncements', color: '#8B5CF6' },
        { label: 'Manage Events', emoji: '📅', screen: 'AdminEvents', color: '#10B981' },
        { label: 'System Reports', emoji: '📈', screen: 'AdminReports', color: '#F59E0B' },
        { label: 'Behavior Notes', emoji: '⚠️', screen: 'AdminBehavior', color: '#EF4444' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#6366F1' }]} />
            <View style={[s.ambientOrb, { bottom: -height * 0.1, right: -width * 0.2, backgroundColor: '#A855F7' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📊</Text>
                    <Text style={s.headerTitle}>System Overview</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Live metrics across the school platform.</Text>

                {/* Stats Grid */}
                <View style={s.statsGrid}>
                    {cards.map((c) => (
                        <LinearGradient key={c.label} colors={c.gradient} style={s.statCard}>
                            <Text style={s.statEmoji}>{c.emoji}</Text>
                            <Text style={s.statValue}>{c.value}</Text>
                            <Text style={s.statLabel}>{c.label}</Text>
                        </LinearGradient>
                    ))}
                </View>

                {/* Recently Joined */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>🕐 Recently Joined</Text>
                        {recent.map((u) => (
                            <View key={u.id} style={s.userRow}>
                                <View style={[s.userAvatar, { backgroundColor: roleBadge(u.role) + '30' }]}>
                                    <Text style={[s.userAvatarText, { color: roleBadge(u.role) }]}>
                                        {(u.first_name || u.username || '?')[0].toUpperCase()}
                                    </Text>
                                </View>
                                <View style={s.userInfo}>
                                    <Text style={s.userName}>{[u.first_name, u.last_name || u.username].filter(Boolean).join(' ')}</Text>
                                    <Text style={s.userEmail}>{u.email}</Text>
                                </View>
                                <View style={[s.roleBadge, { borderColor: roleBadge(u.role) + '60', backgroundColor: roleBadge(u.role) + '15' }]}>
                                    <Text style={[s.roleBadgeText, { color: roleBadge(u.role) }]}>{u.role}</Text>
                                </View>
                            </View>
                        ))}
                    </BlurViewCompat>
                </View>

                {/* Quick Actions */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>⚡ Quick Actions</Text>
                        {quickActions.map((a) => (
                            <TouchableOpacity key={a.label} style={[s.actionRow, { borderColor: a.color + '30' }]} onPress={() => navigation.navigate(a.screen)}>
                                <Text style={s.actionEmoji}>{a.emoji}</Text>
                                <Text style={[s.actionLabel, { color: a.color }]}>{a.label}</Text>
                                <Text style={[s.actionArrow, { color: a.color + '80' }]}>→</Text>
                            </TouchableOpacity>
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

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    statCard: { width: (width - 60) / 2, borderRadius: 20, padding: 18, boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5 },
    statEmoji: { fontSize: 22, marginBottom: 8 },
    statValue: { fontSize: 30, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
    statLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    userRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
    userAvatar: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    userAvatarText: { fontWeight: '900', fontSize: 16 },
    userInfo: { flex: 1 },
    userName: { fontSize: 14, fontWeight: '800', color: colors.text },
    userEmail: { fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 2 },
    roleBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
    roleBadgeText: { fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },

    actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 8, backgroundColor: 'rgba(255,255,255,0.02)' },
    actionEmoji: { fontSize: 18, opacity: 0.8 },
    actionLabel: { flex: 1, fontSize: 14, fontWeight: '800', letterSpacing: 0.3 },
    actionArrow: { fontSize: 18 },
});
