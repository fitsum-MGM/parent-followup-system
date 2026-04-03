import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');



export default function TeacherGradesScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: students = [], isLoading: loading } = useFetchData(['students'], '/students/');
    const { mutate: saveGrade, isPending: submitting } = useCreateData('/academics/grades/', ['grades']);
    const [selected, setSelected] = useState('');
    const [subject, setSubject] = useState('');
    const [score, setScore] = useState('');

    const handleSubmit = () => {
        if (!selected || !subject || !score) { Alert.alert('Fill all fields'); return; }
        saveGrade(
            { student: selected, subject, score: parseFloat(score) },
            {
                onSuccess: () => { Alert.alert('✅ Grade Saved', 'Parent will be notified via SMS.'); setSubject(''); setScore(''); setSelected(''); },
                onError: () => Alert.alert('❌ Error', 'Could not save grade.'),
            }
        );
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={theme === 'dark' ? ['#0F172A', '#1E293B'] : ['#f8fafc', '#f1f5f9']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { bottom: height * 0.1, left: -width * 0.2, backgroundColor: '#8B5CF6' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backBtnText}>← Back</Text>
                </TouchableOpacity>
                <Text style={s.title}>Manage Grades</Text>
            </View>
            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={s.contentPad}>
                    <Text style={s.label}>Select Student</Text>
                    {loading ? <ActivityIndicator color="#8B5CF6" size="large" /> : (
                        <ScrollView style={s.pickerBox} nestedScrollEnabled>
                            {students.map(st => (
                                <TouchableOpacity key={st.id}
                                    style={[s.pickerItem, selected === st.id && { backgroundColor: 'rgba(139, 92, 246, 0.15)', borderLeftWidth: 3, borderLeftColor: '#8B5CF6' }]}
                                    onPress={() => setSelected(st.id)}>
                                    <Text style={[s.pickerText, selected === st.id && { color: '#A78BFA', fontWeight: '800' }]}>
                                        {st.user_details?.first_name || `Student #${st.id}`} — {st.assigned_class || 'N/A'}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}

                    <Text style={[s.label, { marginTop: 24 }]}>Subject</Text>
                    <TextInput style={s.input} placeholder="e.g. Mathematics" value={subject}
                        onChangeText={setSubject} placeholderTextColor="#64748B" />

                    <Text style={s.label}>Score (out of 100)</Text>
                    <TextInput style={s.input} placeholder="e.g. 87.5" value={score} keyboardType="decimal-pad"
                        onChangeText={setScore} placeholderTextColor="#64748B" />

                    <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
                        <LinearGradient colors={['#8B5CF6', '#6D28D9']} style={s.submitBtn}>
                            {submitting ? <ActivityIndicator color="white" /> :
                                <Text style={s.submitBtnText}>Save Grade</Text>}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

