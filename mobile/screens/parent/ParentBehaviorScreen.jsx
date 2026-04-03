import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function ParentBehaviorScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: notes = [], isLoading } = useFetchData(['behavior'], '/academics/behavior/');

    const sortedNotes = useMemo(() => {
        return [...notes].sort((a, b) => new Date(b.date_recorded) - new Date(a.date_recorded));
    }, [notes]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#065f46', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <Text style={s.title}>Behavior Notes</Text>
                    <Text style={s.subtitle}>Reports from your child's teachers</Text>
                </View>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#34d399" style={{ marginTop: 40 }} /> :
                        sortedNotes.length === 0 ? (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>🌟</Text>
                                <Text style={s.emptyTitle}>Great news!</Text>
                                <Text style={s.emptyText}>No behavior incidents on record.</Text>
                            </View>
                        ) :
                            sortedNotes.map((n) => (
                                <View key={n.id} style={s.card}>
                                    <View style={s.accentBar} />
                                    <View style={s.cardHeader}>
                                        <Text style={s.cardTitle}>âš ï¸  Teacher Note</Text>
                                        <View style={s.badge}>
                                            <Text style={s.badgeText}>{new Date(n.date_recorded).toLocaleDateString()}</Text>
                                        </View>
                                    </View>
                                    <Text style={s.descText}>{n.description}</Text>
                                </View>
                            ))}
                </View>
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1 },
    header: { padding: 20, paddingTop: 60, paddingBottom: 20, backgroundColor: 'rgba(15,23,42,0.8)' },
    title: { fontSize: 28, fontWeight: '900', color: '#fff' },
    subtitle: { fontSize: 13, color: '#6ee7b7', marginTop: 4, fontWeight: 'bold' },

    listContainer: { padding: 20 },

    emptyState: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 24, padding: 40, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)', marginTop: 20 },
    emptyIcon: { fontSize: 60, marginBottom: 15 },
    emptyTitle: { color: '#34d399', fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
    emptyText: { color: '#a7f3d0', fontSize: 15, textAlign: 'center' },

    card: { backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 20, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    accentBar: { position: 'absolute', top: 0, left: 0, bottom: 0, width: 6, backgroundColor: '#f59e0b' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    cardTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    badge: { backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    badgeText: { color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
    descText: { color: '#cbd5e1', fontSize: 15, lineHeight: 24, fontWeight: '500' }
});
