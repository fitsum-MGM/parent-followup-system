import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const ACT_TYPES = {
    WARNING: { bg: 'rgba(245,158,11,0.1)', text: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
    DETENTION: { bg: 'rgba(249,115,22,0.1)', text: '#fb923c', border: 'rgba(249,115,22,0.3)' },
    SUSPENSION: { bg: 'rgba(239,68,68,0.1)', text: '#f87171', border: 'rgba(239,68,68,0.3)' },
    EXPULSION: { bg: 'rgba(185,28,28,0.1)', text: '#fca5a5', border: 'rgba(185,28,28,0.3)' },
    OTHER: { bg: 'rgba(148,163,184,0.1)', text: '#cbd5e1', border: 'rgba(148,163,184,0.3)' }
};

export default function StudentDisciplinaryScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: records = [], isLoading } = useFetchData(['disciplinary'], '/academics/disciplinary/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const reporterMap = useMemo(() => {
        const m = {};
        users.forEach(u => m[u.id] = u.first_name ? `${u.first_name} ${u.last_name}` : u.username);
        return m;
    }, [users]);

    const sortedRecords = useMemo(() => {
        return [...records].sort((a, b) => new Date(b.date_of_incident) - new Date(a.date_of_incident));
    }, [records]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#7f1d1d', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Disciplinary Records</Text>
                    <Text style={s.subtitle}>{sortedRecords.length} incidents on file</Text>
                </View>

                {/* Info banner */}
                <BlurViewCompat intensity={30} tint="dark" style={s.infoBanner}>
                    <Text style={s.infoIcon}>âš ï¸ </Text>
                    <Text style={s.infoText}>This page shows official disciplinary actions recorded by school administration.</Text>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#f87171" style={{ marginTop: 40 }} /> :
                        sortedRecords.length === 0 ? (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>âœ¨</Text>
                                <Text style={s.emptyTitle}>Clean Record</Text>
                                <Text style={s.emptyText}>You have no disciplinary incidents.</Text>
                            </View>
                        ) :
                            sortedRecords.map((rec) => {
                                const typeStyle = ACT_TYPES[rec.action_taken] || ACT_TYPES.OTHER;

                                return (
                                    <View key={rec.id} style={[s.card, { borderColor: typeStyle.border, backgroundColor: typeStyle.bg }]}>
                                        <View style={s.cardHeader}>
                                            <View>
                                                <Text style={[s.actionTxt, { color: typeStyle.text }]}>{rec.action_taken.replace('_', ' ')}</Text>
                                                <Text style={s.dateTxt}>{new Date(rec.date_of_incident).toLocaleDateString()}</Text>
                                            </View>
                                        </View>

                                        <Text style={s.descTxt}>{rec.description}</Text>

                                        <View style={s.footer}>
                                            <View style={s.reporterBox}>
                                                <Text style={s.footerLbl}>Reported By</Text>
                                                <Text style={s.footerVal}>{reporterMap[rec.reported_by] || 'Admin'}</Text>
                                            </View>
                                            {rec.status && (
                                                <View style={[s.statusBadge, { backgroundColor: rec.status === 'RESOLVED' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)' }]}>
                                                    <Text style={[s.statusBadgeTxt, { color: rec.status === 'RESOLVED' ? '#6ee7b7' : '#fca5a5' }]}>{rec.status}</Text>
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                );
                            })}
                </View>
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1 },
    header: { padding: 20, paddingTop: 60, paddingBottom: 10 },
    backBtn: { marginBottom: 15, alignSelf: 'flex-start', padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
    backBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    title: { fontSize: 28, fontWeight: '900', color: '#fff' },
    subtitle: { fontSize: 13, color: '#fca5a5', marginTop: 4, fontWeight: 'bold' },

    infoBanner: { flexDirection: 'row', padding: 15, backgroundColor: 'rgba(0,0,0,0.3)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
    infoIcon: { fontSize: 20, marginRight: 10 },
    infoText: { color: '#cbd5e1', fontSize: 13, flex: 1, lineHeight: 18 },

    listContainer: { padding: 20 },

    emptyState: { alignItems: 'center', marginTop: 40 },
    emptyIcon: { fontSize: 40, marginBottom: 10 },
    emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
    emptyText: { color: '#94a3b8', fontSize: 14 },

    card: { borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', paddingBottom: 10 },
    actionTxt: { fontSize: 16, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
    dateTxt: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2, fontWeight: 'bold' },

    descTxt: { color: '#e2e8f0', fontSize: 14, lineHeight: 22, marginBottom: 15 },

    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12 },
    reporterBox: { flex: 1 },
    footerLbl: { color: 'rgba(255,255,255,0.5)', fontSize: 10, textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: 1 },
    footerVal: { color: '#fff', fontSize: 13, fontWeight: 'bold', marginTop: 2 },

    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusBadgeTxt: { fontSize: 10, fontWeight: 'bold', letterSpacing: 1 }
});
