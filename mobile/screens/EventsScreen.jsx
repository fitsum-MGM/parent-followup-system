import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../components/BlurViewCompat';
import { useFetchData } from '../hooks/useApi';
import { useTheme } from '../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function EventsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: events = [], isLoading: loading } = useFetchData(['events'], '/communication/events/');

    const renderItem = ({ item }) => (
        <View style={s.cardWrapper}>
            <BlurViewCompat intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.cardHeader}>
                    <Text style={s.cardTitle}>{item.title}</Text>
                    <View style={s.dateBadge}>
                        <Text style={s.dateText}>{item.date}</Text>
                    </View>
                </View>
                {item.location && (
                    <View style={s.locationRow}>
                        <Text style={{ fontSize: 14 }}>📍</Text>
                        <Text style={s.location}>{item.location}</Text>
                    </View>
                )}
                {item.description && <Text style={s.desc}>{item.description}</Text>}
            </BlurViewCompat>
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#064E3B', '#022C22']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.08, left: -width * 0.2, backgroundColor: '#10B981' }]} />
            <View style={[s.ambientOrb, { bottom: height * 0.1, right: -width * 0.25, backgroundColor: '#059669', opacity: 0.1 }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <Text style={s.headerTitle}>School Events</Text>
                <View style={{ width: 44 }} />
            </View>

            {loading ? (
                <View style={s.center}>
                    <ActivityIndicator size="large" color="#10B981" style={{ transform: [{ scale: 1.5 }] }} />
                </View>
            ) : (
                <FlatList
                    data={events}
                    keyExtractor={item => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={s.list}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={s.empty}>
                            <Text style={s.emptyIcon}>📆</Text>
                            <Text style={s.emptyText}>No upcoming events</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: '#022C22' },
    ambientOrb: { position: 'absolute', width: height * 0.35, height: height * 0.35, borderRadius: height * 0.175, opacity: 0.15 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
    headerTitle: { fontSize: 22, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'), borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#6EE7B7', fontSize: 20, fontWeight: '900' },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    list: { padding: 20 },

    cardWrapper: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    card: { padding: 22, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'), position: 'relative' },
    cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#10B981' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    cardTitle: { fontSize: 17, fontWeight: '900', color: colors.text, flex: 1, marginRight: 12, letterSpacing: -0.2 },
    dateBadge: { backgroundColor: 'rgba(16, 185, 129, 0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' },
    dateText: { color: '#6EE7B7', fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)'), padding: 10, borderRadius: 12 },
    location: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
    desc: { fontSize: 14, color: '#CBD5E1', lineHeight: 22, fontWeight: '500' },

    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#6EE7B7', fontSize: 16, fontWeight: '800' },
});
