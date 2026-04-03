import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function PrincipalTimetableScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: records = [], isLoading } = useFetchData(['timetable'], '/academics/timetable/');
    const { data: users = [] } = useFetchData(['users'], '/users/list/');

    const [classFilter, setClassFilter] = useState('ALL');
    const [selectedDay, setSelectedDay] = useState(DAYS[0]);

    const teachers = useMemo(() => users.filter(u => u.role === 'TEACHER'), [users]);
    const teacherMap = useMemo(() => {
        const map = {};
        teachers.forEach(t => map[t.id] = `${t.first_name || ''} ${t.last_name || ''}`.trim() || t.username);
        return map;
    }, [teachers]);

    const classOptions = useMemo(() =>
        [...new Set(records.map(r => r.assigned_class).filter(Boolean))].sort(),
        [records]);

    if (classOptions.length > 0 && classFilter === 'ALL') {
        setClassFilter(classOptions[0]);
    }

    const daySchedule = useMemo(() => {
        return records
            .filter(r => r.assigned_class === classFilter && r.day_of_week === selectedDay.substring(0, 3).toUpperCase())
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
    }, [records, classFilter, selectedDay]);

    const formatTime = (timeStr) => {
        if (!timeStr) return '';
        const [h, m] = timeStr.split(':');
        const d = new Date(); d.setHours(h, m, 0);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#7e22ce', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                {/* Header */}
                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>School Timetable</Text>
                    <Text style={s.subtitle}>Overview of all classes</Text>
                </View>

                {/* Filters */}
                <BlurViewCompat intensity={30} tint="dark" style={s.filterContainer}>
                    <View style={s.pickerWrapper}>
                        <Picker
                            selectedValue={classFilter}
                            onValueChange={setClassFilter}
                            style={s.picker}
                            dropdownIconColor="#fff"
                        >
                            <Picker.Item label="Select Class..." value="ALL" color={theme === 'dark' ? '#fff' : '#000'} />
                            {classOptions.map(c => <Picker.Item key={c} label={c} value={c} color={theme === 'dark' ? '#fff' : '#000'} />)}
                        </Picker>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.daysScroll}>
                        {DAYS.map(day => (
                            <TouchableOpacity
                                key={day}
                                style={[s.dayTab, selectedDay === day && s.dayTabActive]}
                                onPress={() => setSelectedDay(day)}
                            >
                                <Text style={[s.dayTabText, selectedDay === day && s.dayTabTextActive]}>{day.substring(0, 3)}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </BlurViewCompat>

                {/* List */}
                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#a855f7" style={{ marginTop: 40 }} /> :
                        classFilter === 'ALL' ? <Text style={s.emptyText}>Please select a class above.</Text> :
                            daySchedule.length === 0 ? <Text style={s.emptyText}>No classes scheduled for {selectedDay}.</Text> :
                                daySchedule.map((c, i) => (
                                    <View key={c.id} style={s.card}>
                                        <View style={s.timeBox}>
                                            <Text style={s.timeText}>{formatTime(c.start_time)}</Text>
                                            <Text style={s.timeLine}>|</Text>
                                            <Text style={s.timeText}>{formatTime(c.end_time)}</Text>
                                        </View>
                                        <View style={s.cardContent}>
                                            <Text style={s.subject}>{c.subject}</Text>
                                            <Text style={s.teacher}>👨‍🏫 {teacherMap[c.teacher] || 'Unknown'}</Text>
                                            <Text style={s.room}>🏢Room: {c.room_number}</Text>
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
    subtitle: { fontSize: 13, color: '#e9d5ff', marginTop: 4, fontWeight: 'bold' },

    filterContainer: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    pickerWrapper: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginBottom: 15 },
    picker: { color: '#fff', height: 50 },

    daysScroll: { flexDirection: 'row' },
    dayTab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    dayTabActive: { backgroundColor: '#a855f7', borderColor: '#c084fc' },
    dayTabText: { color: '#94a3b8', fontWeight: 'bold', fontSize: 13 },
    dayTabTextActive: { color: '#fff' },

    listContainer: { padding: 20 },
    emptyText: { color: '#94a3b8', textAlign: 'center', marginTop: 40, fontSize: 15 },

    card: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    timeBox: { padding: 15, backgroundColor: 'rgba(168,85,247,0.1)', alignItems: 'center', justifyContent: 'center', width: 80, borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.05)' },
    timeText: { color: '#d8b4fe', fontSize: 11, fontWeight: 'bold' },
    timeLine: { color: '#a855f7', fontSize: 10, marginVertical: 2 },
    cardContent: { padding: 15, flex: 1, justifyContent: 'center' },
    subject: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
    teacher: { color: '#cbd5e1', fontSize: 13, marginBottom: 2 },
    room: { color: '#94a3b8', fontSize: 12 }
});
