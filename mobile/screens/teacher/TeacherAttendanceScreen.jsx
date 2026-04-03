import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export const ScreenHeader = ({ title, navigation }) => (
    <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
    </View>
);

export default function TeacherAttendanceScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: students = [], isLoading: loading } = useFetchData(['students'], '/students/');
    const { mutate: markAttendance, isPending: submitting } = useCreateData('/academics/attendance/', ['attendance']);
    const [selected, setSelected] = useState('');
    const [status, setStatus] = useState('PRESENT');

    const handleSubmit = () => {
        if (!selected) { Alert.alert('Select a student first'); return; }
        markAttendance(
            { student: selected, date: new Date().toISOString().split('T')[0], status },
            {
                onSuccess: () => { Alert.alert('✅ Success', `Attendance marked as ${status}`); setSelected(''); },
                onError: () => Alert.alert('❌ Error', 'Could not save attendance.'),
            }
        );
    };

    const statusConfig = {
        PRESENT: { colors: ['#10B981', '#059669'], label: 'Present' },
        ABSENT: { colors: ['#EF4444', '#DC2626'], label: 'Absent' },
        LATE: { colors: ['#F59E0B', '#D97706'], label: 'Late' },
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={theme === 'dark' ? ['#0F172A', '#1E293B'] : ['#f8fafc', '#f1f5f9']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.05, right: -width * 0.15, backgroundColor: '#10B981' }]} />

            <ScreenHeader title="Take Attendance" navigation={navigation} />

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={s.contentPad}>
                    <Text style={s.label}>Select Student</Text>
                    {loading ? <ActivityIndicator color="#10B981" size="large" /> : (
                        <ScrollView style={s.pickerBox} nestedScrollEnabled>
                            {students.map(st => (
                                <TouchableOpacity key={st.id}
                                    style={[s.pickerItem, selected === st.id && { backgroundColor: 'rgba(16, 185, 129, 0.15)', borderLeftWidth: 3, borderLeftColor: '#10B981' }]}
                                    onPress={() => setSelected(st.id)}>
                                    <Text style={[s.pickerText, selected === st.id && { color: '#10B981', fontWeight: '800' }]}>
                                        {st.user_details?.first_name || `Student #${st.id}`} — {st.assigned_class || 'N/A'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}

                    <Text style={[s.label, { marginTop: 24 }]}>Status</Text>
                    <View style={s.statusRow}>
                        {['PRESENT', 'ABSENT', 'LATE'].map(opt => (
                            <TouchableOpacity key={opt} style={{ flex: 1 }} onPress={() => setStatus(opt)}>
                                {status === opt ? (
                                    <LinearGradient colors={statusConfig[opt].colors} style={s.statusBtn}>
                                        <Text style={[s.statusBtnText, { color: '#FFFFFF' }]}>{statusConfig[opt].label}</Text>
                                    </LinearGradient>
                                ) : (
                                    <View style={[s.statusBtn, { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]}>
                                        <Text style={s.statusBtnText}>{statusConfig[opt].label}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>

                    <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
                        <LinearGradient colors={['#10B981', '#059669']} style={s.submitBtn}>
                            {submitting ? <ActivityIndicator color="white" /> :
                                <Text style={s.submitBtnText}>Save Attendance</Text>}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

