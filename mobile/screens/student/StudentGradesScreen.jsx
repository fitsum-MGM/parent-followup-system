import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function StudentGradesScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: grades = [], isLoading: loading } = useFetchData(['grades'], '/academics/grades/');
    const average = grades.length
        ? (grades.reduce((s, g) => s + parseFloat(g.score), 0) / grades.length).toFixed(1) + '%'
        : '—';

    const gradeColor = (score) => {
        const n = parseFloat(score);
        if (n >= 90) return { color: '#10B981', label: 'Excellent' };
        if (n >= 75) return { color: '#3B82F6', label: 'Good' };
        if (n >= 60) return { color: '#F59E0B', label: 'Average' };
        return { color: '#EF4444', label: 'Needs Work' };
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#2E1065', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.05, right: -width * 0.15, backgroundColor: '#D946EF' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={s.title}>My Grades</Text>
            </View>

            {loading ? <ActivityIndicator size="large" color="#D946EF" style={{ marginTop: 60, transform: [{ scale: 1.5 }] }} /> : (
                <>
                    <View style={s.avgWrapper}>
                        <BlurViewCompat intensity={30} tint="dark" style={s.avgBlur}>
                            <LinearGradient colors={['rgba(217, 70, 239, 0.2)', 'transparent']} style={s.avgInner}>
                                <Text style={s.avgLabel}>Your Average</Text>
                                <Text style={s.avgValue}>{average}</Text>
                                <Text style={s.avgSub}>{grades.length} assessments recorded</Text>
                            </LinearGradient>
                        </BlurViewCompat>
                    </View>

                    <ScrollView style={{ paddingHorizontal: 16, marginTop: 8 }} showsVerticalScrollIndicator={false}>
                        {grades.length === 0 ? (
                            <Text style={s.empty}>No grades posted yet.</Text>
                        ) : grades.map(g => {
                            const c = gradeColor(g.score);
                            return (
                                <View key={g.id} style={s.card}>
                                    <View style={[s.cardAccent, { backgroundColor: c.color }]} />
                                    <View style={{ flex: 1, paddingLeft: 16 }}>
                                        <Text style={s.subject}>{g.subject}</Text>
                                        <Text style={s.date}>{new Date(g.date_recorded).toLocaleDateString()}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <View style={[s.scorePill, { backgroundColor: `${c.color}20`, borderColor: `${c.color}40` }]}>
                                            <Text style={[s.scoreNum, { color: c.color, textShadow: `0 0 8px ${c.color}` }]}>{parseFloat(g.score).toFixed(1)}%</Text>
                                        </View>
                                        <Text style={[s.gradeLabel, { color: c.color }]}>{c.label}</Text>
                                    </View>
                                </View>
                            );
                        })}
                        
                    </ScrollView>
                </>
            )}
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.35, height: height * 0.35, borderRadius: height * 0.175, opacity: 0.15 },

    header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center' },
    backBtn: { marginRight: 16, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'), borderRadius: 12, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#E9D5FF', fontWeight: '800', fontSize: 13 },
    title: { color: colors.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },

    avgWrapper: { marginHorizontal: 20, marginBottom: 10, borderRadius: 28, overflow: 'hidden', boxShadow: '0px 10px 15px rgba(0,0,0,0.4)', elevation: 10 },
    avgBlur: { backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    avgInner: { padding: 28, alignItems: 'center' },
    avgLabel: { color: '#E9D5FF', fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    avgValue: { color: colors.text, fontSize: 52, fontWeight: '900', marginVertical: 6, textShadow: '0 0 20px #D946EF' },
    avgSub: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },

    card: { backgroundColor: colors.border, borderRadius: 20, padding: 18, marginBottom: 14, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, position: 'relative', overflow: 'hidden' },
    cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, borderTopLeftRadius: 20, borderBottomLeftRadius: 20 },
    subject: { fontSize: 17, fontWeight: '900', color: colors.text },
    date: { fontSize: 11, color: '#E9D5FF', marginTop: 4, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    scorePill: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, borderWidth: 1 },
    scoreNum: { fontWeight: '900', fontSize: 18 },
    gradeLabel: { fontSize: 10, fontWeight: '800', marginTop: 6, textTransform: 'uppercase', letterSpacing: 1 },
    empty: { textAlign: 'center', color: '#E9D5FF', marginTop: 60, fontSize: 15, fontWeight: '600' },
});
