import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function ParentTimetableScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: items = [], isLoading: loading } = useFetchData(["parentTimetable"], '/academics/timetable/');

    const renderItem = ({ item }) => (
        <View style={s.cardWrapper}>
            <BlurViewCompat intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <LinearGradient colors={['#14B8A6', '#14B8A6' + '55']} style={s.timeBox}>
                        <Text style={s.timeDay}>{(item.day_of_week || '').slice(0, 3).toUpperCase()}</Text>
                        <Text style={s.timeVal}>{item.start_time?.slice(0,5) || '--'}</Text>
                    </LinearGradient>
                    <View style={s.info}>
                        <Text style={s.title}>{item.subject_name || item.subject || 'Subject'}</Text>
                        <Text style={s.sub}>{item.teacher_name || ''} • Room {item.room || '?'}</Text>
                        <Text style={s.subMuted}>{item.start_time?.slice(0,5)} – {item.end_time?.slice(0,5)} • {item.classroom_name || item.classroom || ''}</Text>
                    </View>
                </View>
            </BlurViewCompat>
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#042F2E', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#14B8A6' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>⌚</Text>
                    <Text style={s.headerTitle}>Class Timetable</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            {loading ? (
                <View style={s.center}>
                    <ActivityIndicator size="large" color="#14B8A6" style={{ transform: [{ scale: 1.5 }] }} />
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={item => item.id?.toString() || Math.random().toString()}
                    renderItem={renderItem}
                    contentContainerStyle={s.list}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={
                        <Text style={s.countText}>{items.length} record{items.length !== 1 ? 's' : ''}</Text>
                    }
                    ListEmptyComponent={
                        <View style={s.empty}>
                            <Text style={s.emptyIcon}>⌚</Text>
                            <Text style={s.emptyText}>No class timetable found</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#14B8A6', fontSize: 20, fontWeight: '900' },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    list: { padding: 20, paddingBottom: 80 },
    countText: { color: '#64748B', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },

    cardWrapper: { borderRadius: 20, overflow: 'hidden', marginBottom: 14, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    card: { padding: 18, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'), position: 'relative' },
    cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#14B8A6' },

    row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    rowTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    info: { flex: 1 },

    avatar: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    avatarTxt: { color: colors.text, fontWeight: '900', fontSize: 18 },

    scoreBox: { width: 58, height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    scoreVal: { color: colors.text, fontWeight: '900', fontSize: 18 },

    timeBox: { width: 58, height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    timeDay: { color: (theme === 'dark' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)'), fontWeight: '800', fontSize: 10, letterSpacing: 1 },
    timeVal: { color: colors.text, fontWeight: '900', fontSize: 16 },

    statusDot: { width: 14, height: 14, borderRadius: 7, marginRight: 2 },
    sevIcon: { fontSize: 24, marginRight: 4 },

    title: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 4, letterSpacing: -0.2 },
    sub: { fontSize: 12, color: colors.textMuted, fontWeight: '700', marginBottom: 4 },
    subMuted: { fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 4 },
    desc: { fontSize: 13, color: '#CBD5E1', lineHeight: 20, fontWeight: '500', marginTop: 4 },
    badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, fontSize: 11, fontWeight: '800', marginTop: 6 },
    tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: colors.border, color: colors.textMuted, fontSize: 11, fontWeight: '700' },

    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#64748B', fontSize: 16, fontWeight: '800' },
});
