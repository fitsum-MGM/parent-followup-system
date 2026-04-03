import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function LibrarianDashboard({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: books = [], isLoading: loadB } = useFetchData(['books'], '/library/books/');
    const { data: loans = [], isLoading: loadL } = useFetchData(['loans'], '/library/loans/');
    const loading = loadB || loadL;

    const available = books.reduce((sum, b) => sum + (b.available_copies ?? 0), 0);
    const borrowed = loans.filter(l => l.status === 'BORROWED').length;
    const overdue = loans.filter(l => l.status === 'OVERDUE').length;

    const actions = [
        { icon: '📊', label: 'Overview', colors: ['#4F46E5', '#3730A3'], route: 'LibOverview' },
        { icon: '📚', label: 'All Books', colors: ['#F43F5E', '#E11D48'], route: 'LibBooks' },
        { icon: '➕', label: 'Add Book', colors: ['#8B5CF6', '#6D28D9'], route: 'LibAddBook' },
        { icon: '📖', label: 'Loans', colors: ['#F59E0B', '#D97706'], route: 'LibLoans' },
    ];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#4C0519', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.orb, { top: -height * 0.1, right: -width * 0.2, backgroundColor: '#F43F5E' }]} />

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={s.header}>
                    <View>
                        <Text style={s.greeting}>Librarian Portal</Text>
                        <Text style={s.name}>Tana Hayk Library</Text>
                    </View>
                    <TouchableOpacity style={s.logoutBtn} onPress={() => navigation.navigate('Profile')}>
                        <BlurViewCompat intensity={20} tint="light" style={s.logoutBlur}>
                            <Text style={s.logoutText}>Profile</Text>
                        </BlurViewCompat>
                    </TouchableOpacity>
                </View>

                <Text style={s.sectionTitle}>📖 Library Stats</Text>
                {loading ? <ActivityIndicator color="#F43F5E" size="large" style={{ marginTop: 40 }} /> : (
                    <>
                        <View style={s.statsRow}>
                            {[{ label: 'Titles', val: books.length, col: '#F43F5E' }, { label: 'Available', val: available, col: '#10B981' }, { label: 'Borrowed', val: borrowed, col: '#F59E0B' }, { label: 'Overdue', val: overdue, col: '#EF4444' }].map((st, i) => (
                                <View key={i} style={s.statWrap}>
                                    <BlurViewCompat intensity={25} tint="dark" style={s.statCard}>
                                        <View style={[s.statInner, { borderTopColor: st.col }]}>
                                            <Text style={[s.statVal, { color: st.col }]}>{st.val}</Text>
                                            <Text style={s.statLbl}>{st.label}</Text>
                                        </View>
                                    </BlurViewCompat>
                                </View>
                            ))}
                        </View>

                        <Text style={s.sectionTitle}>⚡ Quick Actions</Text>
                        <View style={s.actionGrid}>
                            {actions.map(a => (
                                <TouchableOpacity key={a.label} style={s.actionButton} onPress={() => navigation.navigate(a.route)}>
                                    <LinearGradient colors={a.colors} style={s.actionIconBox}>
                                        <Text style={{ fontSize: 28 }}>{a.icon}</Text>
                                    </LinearGradient>
                                    <Text style={s.actionLabel}>{a.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </>
                )}
                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    orb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },
    scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 36 , paddingRight: 55 },
    greeting: { color: '#FDA4AF', fontSize: 13, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase' },
    name: { color: colors.text, fontSize: 26, fontWeight: '900', marginTop: 4 },
    logoutBtn: { borderRadius: 16, overflow: 'hidden' },
    logoutBlur: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: colors.border },
    logoutText: { color: colors.text, fontWeight: '800', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
    sectionTitle: { fontSize: 20, fontWeight: '900', color: colors.text, marginTop: 10, marginBottom: 18 },
    statsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24 },
    statWrap: { width: '47%', borderRadius: 20, overflow: 'hidden', marginBottom: 14, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    statCard: { backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)') },
    statInner: { padding: 20, alignItems: 'center', borderTopWidth: 3 },
    statVal: { fontSize: 30, fontWeight: '900' },
    statLbl: { color: colors.textMuted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },
    actionGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
    actionButton: { width: '25%', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
    actionIconBox: { width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 10, boxShadow: '0px 6px 8px rgba(0,0,0,0.3)', elevation: 6 },
    actionLabel: { color: '#E2E8F0', fontWeight: '800', fontSize: 11, textAlign: 'center' },
});
