import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

export default function ParentAttendanceScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: attendance = [], isLoading } = useFetchData(['attendance'], '/academics/attendance/');

    const sortedAtt = useMemo(() => {
        return [...attendance].sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [attendance]);

    const stats = useMemo(() => {
        const total = sortedAtt.length;
        const present = sortedAtt.filter(x => x.status === 'PRESENT').length;
        const absent = sortedAtt.filter(x => x.status === 'ABSENT').length;
        const late = sortedAtt.filter(x => x.status === 'LATE').length;
        const prc = total > 0 ? Math.round((present / total) * 100) : 0;
        return { total, present, absent, late, prc };
    }, [sortedAtt]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#0f766e', '#022c22']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Attendance Records</Text>
                    <Text style={s.subtitle}>{stats.prc}% Overall Present Rate</Text>
                </View>

                {/* Stats row sticky header */}
                <BlurViewCompat intensity={30} tint="dark" style={s.statsContainer}>
                    <View style={s.statBox}>
                        <Text style={[s.statNum, { color: '#34d399' }]}>{stats.present}</Text>
                        <Text style={s.statLbl}>Present</Text>
                    </View>
                    <View style={s.statBox}>
                        <Text style={[s.statNum, { color: '#f87171' }]}>{stats.absent}</Text>
                        <Text style={s.statLbl}>Absent</Text>
                    </View>
                    <View style={s.statBox}>
                        <Text style={[s.statNum, { color: '#fbbf24' }]}>{stats.late}</Text>
                        <Text style={s.statLbl}>Late</Text>
                    </View>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 40 }} /> :
                        sortedAtt.length === 0 ? <Text style={s.emptyText}>No attendance records found for your child.</Text> :
                            sortedAtt.map((rec) => {
                                const isPr = rec.status === 'PRESENT';
                                const isAb = rec.status === 'ABSENT';
                                const color = isPr ? '#10b981' : isAb ? '#ef4444' : '#f59e0b';
                                const bg = isPr ? 'rgba(16,185,129,0.1)' : isAb ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)';

                                return (
                                    <View key={rec.id} style={[s.card, { borderColor: color + '40', backgroundColor: bg }]}>
                                        <View style={s.dateCol}>
                                            <Text style={s.dateDay}>{new Date(rec.date).getDate()}</Text>
                                            <Text style={s.dateMonth}>{new Date(rec.date).toLocaleDateString('default', { month: 'short' })}</Text>
                                            <Text style={s.dateYear}>{new Date(rec.date).getFullYear()}</Text>
                                        </View>
                                        <View style={s.infoCol}>
                                            <Text style={[s.statusTxt, { color }]}>{rec.status}</Text>
                                            {rec.remarks ? <Text style={s.remarks}>"{rec.remarks}"</Text> : null}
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
    subtitle: { fontSize: 13, color: '#34d399', marginTop: 4, fontWeight: 'bold' },

    statsContainer: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    statBox: { alignItems: 'center' },
    statNum: { fontSize: 22, fontWeight: '900' },
    statLbl: { color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginTop: 4 },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { flexDirection: 'row', borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1, alignItems: 'center' },
    dateCol: { alignItems: 'center', paddingRight: 15, borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.1)', marginRight: 15 },
    dateDay: { color: '#fff', fontSize: 24, fontWeight: '900' },
    dateMonth: { color: '#cbd5e1', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
    dateYear: { color: '#64748b', fontSize: 10 },
    infoCol: { flex: 1 },
    statusTxt: { fontSize: 18, fontWeight: 'bold', textTransform: 'capitalize', letterSpacing: 1 },
    remarks: { color: '#cbd5e1', fontSize: 13, marginTop: 4, fontStyle: 'italic' }
});
