import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { Picker } from '@react-native-picker/picker';
import api from '../../api';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const CURRENT_YEAR = new Date().getFullYear();
const SCHOOL_PREFIX = 'TH';

function generateStudentId(firstName, lastName, allStudentIds) {
    const f = (firstName?.[0] || 'X').toUpperCase().replace(/[^A-Z]/g, 'X');
    const l = (lastName?.[0] || 'X').toUpperCase().replace(/[^A-Z]/g, 'X');
    const prefix = `${SCHOOL_PREFIX}-${CURRENT_YEAR}-${f}${l}`;
    const existing = (allStudentIds || []).filter(id => id && id.startsWith(prefix));
    const nextNum = existing.length + 1;
    return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

export default function RegistrarStudentsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: parentList = [] } = useFetchData(['parents'], '/users/parents/');
    const { data: classrooms = [] } = useFetchData(['classrooms'], '/academics/classrooms/');
    const { data: allUsers = [], refetch: refetchStudents } = useFetchData(['students-all'], '/users/list/');

    const allStudents = useMemo(() => allUsers.filter(u => u.role === 'STUDENT'), [allUsers]);
    const allStudentIds = useMemo(() => allStudents.map(st => st.student_profile?.student_id_number).filter(Boolean), [allStudents]);

    const [form, setForm] = useState({
        student_first_name: '', student_last_name: '', student_username: '',
        student_password: '', grade_level: 'Grade 9', gender: '', date_of_birth: '',
        assigned_class: '', student_id_number: '',
        parent_first_name: '', parent_last_name: '', parent_username: '',
        parent_password: '', parent_phone: '', parent_email: ''
    });

    const [loading, setLoading] = useState(false);
    const [idManuallyEdited, setIdManuallyEdited] = useState(false);
    const [parentMode, setParentMode] = useState('new'); // 'new' or 'existing'
    const [selectedParentId, setSelectedParentId] = useState('');

    useEffect(() => {
        if (idManuallyEdited) return;
        if (form.student_first_name || form.student_last_name) {
            const generatedId = generateStudentId(form.student_first_name, form.student_last_name, allStudentIds);
            setForm(prev => ({ ...prev, student_id_number: generatedId }));
        }
    }, [form.student_first_name, form.student_last_name, allStudentIds, idManuallyEdited]);

    const filteredClassrooms = useMemo(() => {
        return classrooms.filter(c => !form.grade_level || c.grade_level === form.grade_level);
    }, [classrooms, form.grade_level]);

    const displayClassrooms = filteredClassrooms.length > 0 ? filteredClassrooms : classrooms;

    const handleSubmit = async () => {
        if (!form.student_first_name || !form.student_last_name || !form.student_username || !form.student_password || !form.gender || !form.assigned_class) {
            Alert.alert("Error", "Please fill all required student fields (*).");
            return;
        }

        if (parentMode === 'new') {
            if (!form.parent_first_name || !form.parent_last_name || !form.parent_username || !form.parent_password || !form.parent_phone) {
                Alert.alert("Error", "Please fill all required parent fields (*).");
                return;
            }
        } else {
            if (!selectedParentId) {
                Alert.alert("Error", "Please select an existing parent.");
                return;
            }
        }

        setLoading(true);
        try {
            const payload = {
                student: {
                    first_name: form.student_first_name,
                    last_name: form.student_last_name,
                    username: form.student_username,
                    password: form.student_password,
                    role: 'STUDENT',
                },
                profile: {
                    grade_level: form.grade_level,
                    gender: form.gender,
                    date_of_birth: form.date_of_birth || null,
                    assigned_class: form.assigned_class,
                    student_id_number: form.student_id_number,
                },
                parent_mode: parentMode,
            };

            if (parentMode === 'new') {
                payload.parent = {
                    first_name: form.parent_first_name,
                    last_name: form.parent_last_name,
                    username: form.parent_username,
                    password: form.parent_password,
                    phone_number: form.parent_phone,
                    email: form.parent_email || '',
                    role: 'PARENT',
                };
            } else {
                payload.parent_id = selectedParentId;
            }

            await api.post('/users/register-student/', payload);
            Alert.alert("Success", "Student enrolled successfully!");

            // Reset form
            setForm({
                student_first_name: '', student_last_name: '', student_username: '',
                student_password: '', grade_level: 'Grade 9', gender: '', date_of_birth: '',
                assigned_class: '', student_id_number: '',
                parent_first_name: '', parent_last_name: '', parent_username: '',
                parent_password: '', parent_phone: '', parent_email: ''
            });
            setIdManuallyEdited(false);
            refetchStudents();
            navigation.goBack();
        } catch (err) {
            Alert.alert("Error", err.response?.data?.error || "Failed to enroll student.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <LinearGradient colors={['#0f766e', '#0f172a']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Enroll Student</Text>
                    <Text style={s.subtitle}>Register a new student and parent</Text>
                </View>

                {/* Form Content */}
                <View style={s.formContainer}>

                    {/* Student Section */}
                    <Text style={s.sectionTitle}>Student Details</Text>
                    <View style={s.card}>
                        <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="First Name *" value={form.student_first_name} onChangeText={t => setForm({ ...form, student_first_name: t })} />
                        <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Last Name *" value={form.student_last_name} onChangeText={t => setForm({ ...form, student_last_name: t })} />
                        <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Username *" value={form.student_username} onChangeText={t => setForm({ ...form, student_username: t })} autoCapitalize="none" />
                        <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Password *" value={form.student_password} onChangeText={t => setForm({ ...form, student_password: t })} secureTextEntry />

                        <View style={s.row}>
                            <View style={s.pickerWrapperHalf}>
                                <Picker selectedValue={form.gender} onValueChange={v => setForm({ ...form, gender: v })} style={s.picker} dropdownIconColor="#fff">
                                    <Picker.Item label="Gender *" value="" color={theme === 'dark' ? '#fff' : '#000'} />
                                    <Picker.Item label="Male" value="M" color={theme === 'dark' ? '#fff' : '#000'} />
                                    <Picker.Item label="Female" value="F" color={theme === 'dark' ? '#fff' : '#000'} />
                                </Picker>
                            </View>
                            <TextInput style={[s.input, { flex: 1, marginBottom: 0 }]} placeholderTextColor="#94a3b8" placeholder="DOB (YYYY-MM-DD)" value={form.date_of_birth} onChangeText={t => setForm({ ...form, date_of_birth: t })} />
                        </View>

                        <Text style={s.label}>Student ID Number</Text>
                        <TextInput style={s.input} placeholderTextColor="#94a3b8" value={form.student_id_number} onChangeText={(t) => { setIdManuallyEdited(true); setForm({ ...form, student_id_number: t }); }} />

                        <View style={s.row}>
                            <View style={s.pickerWrapperHalf}>
                                <Picker selectedValue={form.grade_level} onValueChange={v => setForm({ ...form, grade_level: v, assigned_class: '' })} style={s.picker} dropdownIconColor="#fff">
                                    <Picker.Item label="Grade 9" value="Grade 9" color={theme === 'dark' ? '#fff' : '#000'} />
                                    <Picker.Item label="Grade 10" value="Grade 10" color={theme === 'dark' ? '#fff' : '#000'} />
                                    <Picker.Item label="Grade 11" value="Grade 11" color={theme === 'dark' ? '#fff' : '#000'} />
                                    <Picker.Item label="Grade 12" value="Grade 12" color={theme === 'dark' ? '#fff' : '#000'} />
                                </Picker>
                            </View>
                            <View style={s.pickerWrapperHalf}>
                                <Picker selectedValue={form.assigned_class} onValueChange={v => setForm({ ...form, assigned_class: v })} style={s.picker} dropdownIconColor="#fff">
                                    <Picker.Item label="Class *" value="" color={theme === 'dark' ? '#fff' : '#000'} />
                                    {displayClassrooms.map(c => (
                                        <Picker.Item key={c.id} label={`${c.name} (${c.students_count}/${c.capacity})`} value={c.name} color={theme === 'dark' ? '#fff' : '#000'} />
                                    ))}
                                </Picker>
                            </View>
                        </View>
                    </View>

                    {/* Parent Section */}
                    <Text style={s.sectionTitle}>Parent Guardian</Text>
                    <View style={s.card}>
                        <View style={s.parentModeTabs}>
                            <TouchableOpacity style={[s.tab, parentMode === 'new' && s.tabActive]} onPress={() => setParentMode('new')}>
                                <Text style={[s.tabText, parentMode === 'new' && s.tabTextActive]}>New Parent</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[s.tab, parentMode === 'existing' && s.tabActive]} onPress={() => setParentMode('existing')}>
                                <Text style={[s.tabText, parentMode === 'existing' && s.tabTextActive]}>Existing Parent</Text>
                            </TouchableOpacity>
                        </View>

                        {parentMode === 'new' ? (
                            <View>
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="First Name *" value={form.parent_first_name} onChangeText={t => setForm({ ...form, parent_first_name: t })} />
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Last Name *" value={form.parent_last_name} onChangeText={t => setForm({ ...form, parent_last_name: t })} />
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Username *" value={form.parent_username} onChangeText={t => setForm({ ...form, parent_username: t })} autoCapitalize="none" />
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Password *" value={form.parent_password} onChangeText={t => setForm({ ...form, parent_password: t })} secureTextEntry />
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Phone Number *" value={form.parent_phone} onChangeText={t => setForm({ ...form, parent_phone: t })} keyboardType="phone-pad" />
                                <TextInput style={s.input} placeholderTextColor="#94a3b8" placeholder="Email (Optional)" value={form.parent_email} onChangeText={t => setForm({ ...form, parent_email: t })} keyboardType="email-address" autoCapitalize="none" />
                            </View>
                        ) : (
                            <View style={s.pickerWrapperFull}>
                                <Picker selectedValue={selectedParentId} onValueChange={setSelectedParentId} style={s.picker} dropdownIconColor="#fff">
                                    <Picker.Item label="Select Parent... *" value="" color={theme === 'dark' ? '#fff' : '#000'} />
                                    {parentList.map(p => (
                                        <Picker.Item key={p.id} label={`${p.first_name} ${p.last_name} - ${p.phone_number || ''}`} value={p.id} color={theme === 'dark' ? '#fff' : '#000'} />
                                    ))}
                                </Picker>
                            </View>
                        )}
                    </View>

                    {/* Submit Button */}
                    <TouchableOpacity style={s.submitBtn} onPress={handleSubmit} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.submitBtnText}>Enroll Student</Text>}
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1, paddingBottom: 40 },
    header: { padding: 20, paddingTop: 60, paddingBottom: 20 },
    backBtn: { marginBottom: 15, alignSelf: 'flex-start', padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10 },
    backBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
    title: { fontSize: 28, fontWeight: '900', color: '#fff' },
    subtitle: { fontSize: 13, color: '#ccfbf1', marginTop: 4, fontWeight: 'bold' },

    formContainer: { padding: 20 },
    sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 15, marginTop: 10, alignSelf: 'flex-start' },

    card: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },

    label: { color: '#94a3b8', fontSize: 12, fontWeight: 'bold', marginBottom: 6, marginLeft: 5, textTransform: 'uppercase' },
    input: { backgroundColor: 'rgba(0,0,0,0.3)', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 15 },

    row: { flexDirection: 'row', gap: 10, marginBottom: 15 },
    pickerWrapperHalf: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    pickerWrapperFull: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 10 },
    picker: { color: '#fff', height: 50 },

    parentModeTabs: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 12, p: 4, marginBottom: 20 },
    tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
    tabActive: { backgroundColor: '#0f766e' },
    tabText: { color: '#94a3b8', fontWeight: 'bold', fontSize: 13 },
    tabTextActive: { color: '#fff' },

    submitBtn: { backgroundColor: '#14b8a6', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10, boxShadow: '0px 4px 10px rgba(0,0,0,0.3)', elevation: 5 },
    submitBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});
