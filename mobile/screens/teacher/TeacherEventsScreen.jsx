import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function TeacherEventsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: events = [], isLoading: loading } = useFetchData(['events'], '/communication/events/');

    const renderItem = ({ item: ev }) => (
        <View style={s.eventCard}>
            <BlurViewCompat intensity={25} tint="dark" style={s.blurEvent}>
                <View style={s.eventHeader}>
                    <Text style={s.eventTitle}>{ev.title}</Text>
                    <View style={s.dateBadge}>
                        <Text style={s.dateBadgeText}>{ev.date}</Text>
                    </View>
                </View>
                {ev.location && (
                    <View style={s.locationBox}>
                        <Text style={s.locationText}>📍 {ev.location}</Text>
                    </View>
                )}
                {ev.description && <Text style={s.eventDesc}>{ev.description}</Text>}
            </BlurViewCompat>
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#10B981' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📅</Text>
                    <Text style={s.headerTitle}>School Events</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            {loading ? (
                <View style={s.center}><ActivityIndicator size="large" color="#10B981" style={{ transform: [{ scale: 1.5 }] }} /></View>
            ) : (
                <FlatList
                    data={events}
                    keyExtractor={item => item.id?.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={s.list}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={<Text style={s.countText}>{events.length} event{events.length !== 1 ? 's' : ''}</Text>}
                    ListEmptyComponent={
                        <View style={s.empty}>
                            <Text style={s.emptyIcon}>📅</Text>
                            <Text style={s.emptyText}>No events scheduled</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#10B981', fontSize: 20, fontWeight: '900' },

    list: { padding: 20, paddingBottom: 80 },
    countText: { color: '#64748B', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },

    eventCard: { borderRadius: 22, overflow: 'hidden', marginBottom: 12, boxShadow: '0px 4px 8px rgba(0,0,0,0.25)', elevation: 5 },
    blurEvent: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
    eventTitle: { fontSize: 17, fontWeight: '900', color: colors.text, flex: 1, marginRight: 10 },
    dateBadge: { backgroundColor: '#10B98120', borderWidth: 1, borderColor: '#10B98140', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 5 },
    dateBadgeText: { color: '#10B981', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    locationBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 12, marginBottom: 10 },
    locationText: { color: '#94A3B8', fontSize: 13, fontWeight: '600' },
    eventDesc: { color: '#94A3B8', fontSize: 13, fontWeight: '500', lineHeight: 20 },

    empty: { alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#64748B', fontSize: 16, fontWeight: '800' },
});
