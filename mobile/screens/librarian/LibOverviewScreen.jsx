import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function LibOverviewScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: books = [], isLoading: loadingB } = useFetchData(['books'], '/library/books/');
    const { data: checkouts = [], isLoading: loadingC } = useFetchData(['checkouts'], '/library/checkouts/');
    const { data: profile = {}, isLoading: loadingP } = useFetchData(['profile'], '/users/profile/');

    const loading = loadingB || loadingC || loadingP;

    if (loading) {
        return (
            <View style={s.container}>
                <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
                <View style={s.center}><ActivityIndicator size="large" color="#6366F1" style={{ transform: [{ scale: 1.5 }] }} /></View>
            </View>
        );
    }

    const totalTitles = books.length;
    const totalCopies = books.reduce((t, b) => t + (b.copies || b.total_copies || 1), 0);
    const available = books.reduce((t, b) => t + (b.available_copies ?? b.copies ?? 1), 0);
    const borrowed = totalCopies - available;
    const overdue = checkouts.filter(c => c.status === 'OVERDUE' || (c.due_date && new Date(c.due_date) < new Date() && !c.returned_at)).length;

    const kpis = [
        { label: 'Total Titles', value: totalTitles, gradient: ['#6366F1', '#4F46E5'], emoji: '📚' },
        { label: 'Total Copies', value: totalCopies, gradient: ['#8B5CF6', '#7C3AED'], emoji: '📖' },
        { label: 'Available', value: available, gradient: ['#10B981', '#059669'], emoji: '✅' },
        { label: 'Borrowed', value: borrowed, gradient: ['#F59E0B', '#D97706'], emoji: '📤' },
    ];

    const recentCheckouts = [...checkouts].reverse().slice(0, 5);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#6366F1' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📚</Text>
                    <Text style={s.headerTitle}>Library Overview</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Library health at a glance.</Text>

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

                {/* Overdue Alert */}
                {overdue > 0 && (
                    <View style={s.alertCard}>
                        <LinearGradient colors={['#7F1D1D', '#450A0A']} style={s.alertGradient}>
                            <Text style={s.alertEmoji}>⚠️</Text>
                            <View style={{ flex: 1 }}>
                                <Text style={s.alertTitle}>{overdue} Overdue Checkout{overdue !== 1 ? 's' : ''}</Text>
                                <Text style={s.alertDesc}>Follow up with borrowers to return overdue materials.</Text>
                            </View>
                        </LinearGradient>
                    </View>
                )}

                {/* Librarian Info */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>👤 Library Admin</Text>
                        {[
                            ['Name', `${profile.first_name || ''} ${profile.last_name || ''}`],
                            ['Email', profile.email || '—'],
                            ['Role', profile.role || '—'],
                        ].map(([label, value], i) => (
                            <View key={i} style={s.infoRow}>
                                <Text style={s.infoLabel}>{label}</Text>
                                <Text style={s.infoValue}>{value}</Text>
                            </View>
                        ))}
                    </BlurViewCompat>
                </View>

                {/* Recent Checkouts */}
                <View style={s.sectionCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.sectionTitle}>📋 Recent Checkouts</Text>
                        {recentCheckouts.length === 0 ? (
                            <View style={s.empty}>
                                <Text style={s.emptyEmoji}>📋</Text>
                                <Text style={s.emptyText}>No checkouts yet</Text>
                            </View>
                        ) : recentCheckouts.map((c, i) => (
                            <View key={c.id || i} style={s.checkoutRow}>
                                <View style={{ flex: 1 }}>
                                    <Text style={s.checkoutBook}>{c.book_title || c.book || 'Book'}</Text>
                                    <Text style={s.checkoutUser}>{c.borrower_name || c.student || 'Unknown'}</Text>
                                </View>
                                <View style={[s.statusBadge, { borderColor: c.returned_at ? '#10B98140' : (c.status === 'OVERDUE' ? '#EF444440' : '#F59E0B40'), backgroundColor: c.returned_at ? '#10B98115' : (c.status === 'OVERDUE' ? '#EF444415' : '#F59E0B15') }]}>
                                    <Text style={[s.statusText, { color: c.returned_at ? '#10B981' : (c.status === 'OVERDUE' ? '#EF4444' : '#F59E0B') }]}>
                                        {c.returned_at ? 'RETURNED' : (c.status === 'OVERDUE' ? 'OVERDUE' : 'BORROWED')}
                                    </Text>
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
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#6366F1', fontSize: 20, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 20, marginTop: 4 },

    kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    kpiCard: { width: (width - 50) / 2, borderRadius: 22, padding: 20, alignItems: 'center', boxShadow: '0px 4px 8px rgba(0,0,0,0.3)', elevation: 5 },
    kpiEmoji: { fontSize: 22, marginBottom: 8 },
    kpiValue: { fontSize: 30, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1 },
    kpiLabel: { fontSize: 9, fontWeight: '800', color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 },

    alertCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 20 },
    alertGradient: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 14 },
    alertEmoji: { fontSize: 28 },
    alertTitle: { color: '#FCA5A5', fontSize: 16, fontWeight: '900' },
    alertDesc: { color: '#FCA5A5', fontSize: 12, fontWeight: '600', opacity: 0.7, marginTop: 4 },

    sectionCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.25)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    sectionTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },

    infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8 },
    infoLabel: { color: '#94A3B8', fontSize: 13, fontWeight: '700' },
    infoValue: { color: colors.text, fontSize: 14, fontWeight: '900' },

    checkoutRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, marginBottom: 8, gap: 10 },
    checkoutBook: { color: colors.text, fontWeight: '800', fontSize: 14 },
    checkoutUser: { color: '#64748B', fontSize: 11, fontWeight: '600', marginTop: 2 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
    statusText: { fontSize: 9, fontWeight: '900', letterSpacing: 1 },

    empty: { alignItems: 'center', paddingVertical: 20 },
    emptyEmoji: { fontSize: 36, marginBottom: 8 },
    emptyText: { color: '#64748B', fontSize: 14, fontWeight: '700' },
});
