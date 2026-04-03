import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function ParentGradesScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: grades = [], isLoading } = useFetchData(['grades'], '/academics/grades/');

    const avg = useMemo(() => {
        if (!grades.length) return 0;
        const total = grades.reduce((acc, curr) => acc + parseFloat(curr.score), 0);
        return (total / grades.length).toFixed(1);
    }, [grades]);

    const getGradeColor = (score) => {
        const val = parseFloat(score);
        if (val >= 90) return '#10b981'; // Green
        if (val >= 80) return '#3b82f6'; // Blue
        if (val >= 70) return '#f59e0b'; // Yellow
        return '#ef4444'; // Red
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1e40af', '#022c22']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Grades Overview</Text>
                    <Text style={s.subtitle}>Comprehensive performance</Text>
                </View>

                {/* Score banner */}
                <BlurViewCompat intensity={30} tint="dark" style={s.scoreBanner}>
                    <View style={s.scoreBox}>
                        <Text style={s.scoreVal}>{avg}%</Text>
                        <Text style={s.scoreLbl}>Cumulative Average</Text>
                    </View>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 40 }} /> :
                        grades.length === 0 ? <Text style={s.emptyText}>No grade records found for your child.</Text> :
                            grades.map((g) => {
                                const color = getGradeColor(g.score);
                                return (
                                    <View key={g.id} style={[s.card, { borderColor: color + '40', backgroundColor: color + '10' }]}>
                                        <View style={s.cardHeader}>
                                            <View style={s.subBox}>
                                                <Text style={s.subName}>{g.subject}</Text>
                                                <Text style={s.subType}>{g.assessment_name} â€¢ {g.assessment_type}</Text>
                                            </View>
                                            <View style={s.scoreWrap}>
                                                <Text style={[s.rawScore, { color }]}>{g.score}</Text>
                                                <Text style={s.maxScore}>/ 100</Text>
                                            </View>
                                        </View>

                                        <View style={s.dateRow}>
                                            <Text style={s.dateLbl}>Recorded on</Text>
                                            <Text style={s.dateVal}>{new Date(g.date_recorded).toLocaleDateString()}</Text>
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
    subtitle: { fontSize: 13, color: '#93c5fd', marginTop: 4, fontWeight: 'bold' },

    scoreBanner: { alignItems: 'center', paddingVertical: 25, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    scoreBox: { alignItems: 'center' },
    scoreVal: { fontSize: 44, fontWeight: '900', color: '#fff', textShadow: '0 0 10px #3b82f6' },
    scoreLbl: { color: '#bfdbfe', fontSize: 14, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { borderRadius: 16, padding: 18, marginBottom: 15, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', paddingBottom: 15 },
    subBox: { flex: 1, paddingRight: 10 },
    subName: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    subType: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold', marginTop: 3 },
    scoreWrap: { alignItems: 'flex-end' },
    rawScore: { fontSize: 28, fontWeight: '900' },
    maxScore: { color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 'bold' },

    dateRow: { flexDirection: 'row', justifyContent: 'space-between' },
    dateLbl: { color: '#94a3b8', fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
    dateVal: { color: '#fff', fontSize: 12, fontWeight: 'bold' }
});
