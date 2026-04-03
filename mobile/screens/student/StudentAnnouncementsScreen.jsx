import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function StudentAnnouncementsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: announcements = [], isLoading: loading } = useFetchData(['announcements'], '/communication/announcements/');

    const accentColors = ['#D946EF', '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B'];

    return (
        <View style={s.container}>
            <LinearGradient colors={['#2E1065', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { bottom: height * 0.1, left: -width * 0.2, backgroundColor: '#8B5CF6' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={s.title}>Announcements</Text>
            </View>

            {loading ? <ActivityIndicator size="large" color="#D946EF" style={{ marginTop: 60, transform: [{ scale: 1.5 }] }} /> : (
                <ScrollView style={{ padding: 16 }} showsVerticalScrollIndicator={false}>
                    {announcements.length === 0 ? (
                        <View style={s.emptyBox}>
                            <Text style={{ fontSize: 48, marginBottom: 16 }}>📢</Text>
                            <Text style={s.emptyTitle}>All quiet!</Text>
                            <Text style={s.emptySub}>Check back later for school announcements.</Text>
                        </View>
                    ) : announcements.map((ann, i) => {
                        const accent = accentColors[i % accentColors.length];
                        return (
                            <View key={ann.id} style={s.cardWrapper}>
                                <BlurViewCompat intensity={25} tint="dark" style={s.card}>
                                    <View style={[s.cardAccent, { backgroundColor: accent }]} />
                                    <View style={s.topRow}>
                                        <View style={[s.dot, { backgroundColor: accent }]} />
                                        <Text style={s.date}>{new Date(ann.created_at).toLocaleDateString()}</Text>
                                    </View>
                                    <Text style={s.annTitle}>{ann.title}</Text>
                                    <Text style={s.content}>{ann.content}</Text>
                                    {ann.target_audience && ann.target_audience !== 'ALL' && (
                                        <View style={[s.audiencePill, { borderColor: `${accent}40` }]}>
                                            <Text style={[s.audienceText, { color: accent }]}>For: {ann.target_audience}</Text>
                                        </View>
                                    )}
                                </BlurViewCompat>
                            </View>
                        );
                    })}
                    
                </ScrollView>
            )}
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.35, height: height * 0.35, borderRadius: height * 0.175, opacity: 0.1 },

    header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
    backBtn: { marginRight: 16, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'), borderRadius: 12, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#E9D5FF', fontWeight: '800', fontSize: 13 },
    title: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },

    emptyBox: { alignItems: 'center', marginTop: 80 },
    emptyTitle: { fontSize: 22, fontWeight: '900', color: colors.text, marginBottom: 10 },
    emptySub: { fontSize: 14, color: '#E9D5FF', textAlign: 'center', fontWeight: '600' },

    cardWrapper: { borderRadius: 24, overflow: 'hidden', marginBottom: 16, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    card: { padding: 22, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'), position: 'relative' },
    cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4 },
    topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
    date: { color: colors.textMuted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    annTitle: { fontSize: 18, fontWeight: '900', color: colors.text, marginBottom: 8, letterSpacing: -0.2 },
    content: { fontSize: 14, color: '#CBD5E1', lineHeight: 22, fontWeight: '500' },
    audiencePill: { marginTop: 14, alignSelf: 'flex-start', backgroundColor: colors.border, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, borderWidth: 1 },
    audienceText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
});
