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

export default function TeacherBehaviorScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: students = [], isLoading: loading } = useFetchData(['students'], '/students/');
    const { mutate: saveNote, isPending: submitting } = useCreateData('/academics/behavior/', ['behavior']);
    const [selected, setSelected] = useState('');
    const [description, setDescription] = useState('');

    const handleSubmit = () => {
        if (!selected || !description) { Alert.alert('Fill all fields'); return; }
        saveNote(
            { student: selected, description },
            {
                onSuccess: () => { Alert.alert('✅ Note Saved'); setDescription(''); setSelected(''); },
                onError: () => Alert.alert('❌ Error', 'Could not save note.'),
            }
        );
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={theme === 'dark' ? ['#0F172A', '#1E293B'] : ['#f8fafc', '#f1f5f9']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: height * 0.3, right: -width * 0.2, backgroundColor: '#F59E0B' }]} />

            <ScreenHeader title="Behavior Notes" navigation={navigation} />

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={s.contentPad}>
                    <Text style={s.label}>Select Student</Text>
                    {loading ? <ActivityIndicator color="#F59E0B" size="large" /> : (
                        <ScrollView style={s.pickerBox} nestedScrollEnabled>
                            {students.map(st => (
                                <TouchableOpacity key={st.id}
                                    style={[s.pickerItem, selected === st.id && { backgroundColor: 'rgba(245, 158, 11, 0.15)', borderLeftWidth: 3, borderLeftColor: '#F59E0B' }]}
                                    onPress={() => setSelected(st.id)}>
                                    <Text style={[s.pickerText, selected === st.id && { color: '#FCD34D', fontWeight: '800' }]}>
                                        {st.user_details?.first_name || `Student #${st.id}`}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}

                    <Text style={[s.label, { marginTop: 24 }]}>Note Description</Text>
                    <TextInput style={[s.input, { height: 120, textAlignVertical: 'top' }]}
                        placeholder="Describe the behavior..." value={description}
                        onChangeText={setDescription} multiline placeholderTextColor="#64748B" />

                    <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
                        <LinearGradient colors={['#F59E0B', '#D97706']} style={s.submitBtn}>
                            {submitting ? <ActivityIndicator color="white" /> :
                                <Text style={s.submitBtnText}>Save Note</Text>}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

