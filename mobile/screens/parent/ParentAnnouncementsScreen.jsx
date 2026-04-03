import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function ParentAnnouncementsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: announcements = [], isLoading } = useFetchData(['announcements'], '/communication/announcements/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const authorMap = useMemo(() => {
        const m = {};
        users.forEach(u => m[u.id] = u.first_name ? `${u.first_name} ${u.last_name}` : u.username);
        return m;
    }, [users]);

    const filtered = useMemo(() => {
        return announcements
            .filter(a => a.target_audience === 'PARENT' || a.target_audience === 'ALL')
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }, [announcements]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#9d174d', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Announcements</Text>
                    <Text style={s.subtitle}>School updates and news</Text>
                </View>

                {/* Info banner */}
                <BlurViewCompat intensity={30} tint="dark" style={s.infoBanner}>
                    <Text style={s.infoIcon}>📣</Text>
                    <Text style={s.infoText}>Important announcements targeting parents and the general school community.</Text>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#f472b6" style={{ marginTop: 40 }} /> :
                        filtered.length === 0 ? (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>📫</Text>
                                <Text style={s.emptyTitle}>All Caught Up</Text>
                                <Text style={s.emptyText}>There are no new announcements right now.</Text>
                            </View>
                        ) :
                            filtered.map((ann) => (
                                <View key={ann.id} style={s.card}>
                                    <View style={s.cardHeader}>
                                        <Text style={s.annTitle}>{ann.title}</Text>
                                        <View style={s.badge}>
                                            <Text style={s.badgeText}>{ann.target_audience}</Text>
                                        </View>
                                    </View>

                                    <Text style={s.descTxt}>{ann.content}</Text>

                                    <View style={s.footer}>
                                        <Text style={s.footerDate}>{new Date(ann.created_at).toLocaleDateString()}</Text>
                                        <Text style={s.footerAuth}>From: {authorMap[ann.author] || 'Admin'}</Text>
                                    </View>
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
    header: { padding: 20, paddingTop: 60, paddingBottom: 10 },
    backBtn: { marginBottom: 15, alignSelf: 'flex-start', padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
    backBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    title: { fontSize: 28, fontWeight: '900', color: '#fff' },
    subtitle: { fontSize: 13, color: '#fbcfe8', marginTop: 4, fontWeight: 'bold' },

    infoBanner: { flexDirection: 'row', padding: 15, backgroundColor: 'rgba(0,0,0,0.3)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
    infoIcon: { fontSize: 20, marginRight: 10 },
    infoText: { color: '#cbd5e1', fontSize: 13, flex: 1, lineHeight: 18 },

    listContainer: { padding: 20 },

    emptyState: { alignItems: 'center', marginTop: 40 },
    emptyIcon: { fontSize: 40, marginBottom: 10 },
    emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
    emptyText: { color: '#94a3b8', fontSize: 14 },

    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    annTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1, marginRight: 10 },
    badge: { backgroundColor: 'rgba(244,114,182,0.2)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    badgeText: { color: '#fbcfe8', fontSize: 10, fontWeight: 'bold' },

    descTxt: { color: '#e2e8f0', fontSize: 14, lineHeight: 22, marginBottom: 15 },

    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 12 },
    footerDate: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold' },
    footerAuth: { color: '#fbcfe8', fontSize: 12, fontWeight: 'bold' }
});
