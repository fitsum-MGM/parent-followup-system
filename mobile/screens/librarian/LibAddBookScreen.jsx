import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';
import { Picker } from '@react-native-picker/picker';

const { width, height } = Dimensions.get('window');
const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Mathematics', 'History', 'Literature', 'Art', 'Technology', 'Reference', 'Other'];

export default function LibAddBookScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { mutate: addBook, isLoading: saving } = useCreateData('/library/books/', ['books']);

    const [form, setForm] = useState({
        title: '', author: '', isbn: '', category: 'Fiction', publisher: '',
        publish_year: '', shelf_location: '', copies: '1'
    });

    const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

    const submit = () => {
        if (!form.title || !form.author) return Alert.alert('Error', 'Title and Author are required.');
        addBook({ ...form, copies: parseInt(form.copies) || 1 }, {
            onSuccess: () => {
                Alert.alert('Success', `"${form.title}" has been added to the library!`);
                setForm({ title: '', author: '', isbn: '', category: 'Fiction', publisher: '', publish_year: '', shelf_location: '', copies: '1' });
            },
            onError: (err) => Alert.alert('Error', err?.response?.data?.detail || 'Failed to add book.')
        });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#8B5CF6' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📕</Text>
                    <Text style={s.headerTitle}>Add New Book</Text>
                </View>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={s.subtitle}>Register a new book into the library catalog.</Text>

                <View style={s.formCard}>
                    <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                        <Text style={s.groupTitle}>📚 Book Information</Text>

                        <Text style={s.label}>Title *</Text>
                        <TextInput style={s.input} placeholder="Enter book title..." placeholderTextColor="#64748B" value={form.title} onChangeText={v => update('title', v)} />

                        <Text style={s.label}>Author *</Text>
                        <TextInput style={s.input} placeholder="Enter author name..." placeholderTextColor="#64748B" value={form.author} onChangeText={v => update('author', v)} />

                        <Text style={s.label}>ISBN</Text>
                        <TextInput style={s.input} placeholder="ISBN (optional)" placeholderTextColor="#64748B" value={form.isbn} onChangeText={v => update('isbn', v)} />

                        <Text style={s.label}>Category</Text>
                        <View style={s.pickerBox}>
                            <Picker selectedValue={form.category} onValueChange={v => update('category', v)} style={s.picker} dropdownIconColor={colors.text}>
                                {CATEGORIES.map(c => <Picker.Item key={c} label={c} value={c} color={colors.text} />)}
                            </Picker>
                        </View>

                        <View style={s.divider} />
                        <Text style={s.groupTitle}>📦 Publishing Details</Text>

                        <Text style={s.label}>Publisher</Text>
                        <TextInput style={s.input} placeholder="Publisher name..." placeholderTextColor="#64748B" value={form.publisher} onChangeText={v => update('publisher', v)} />

                        <View style={s.row2}>
                            <View style={{ flex: 1 }}>
                                <Text style={s.label}>Publish Year</Text>
                                <TextInput style={s.input} placeholder="YYYY" placeholderTextColor="#64748B" value={form.publish_year} onChangeText={v => update('publish_year', v)} keyboardType="number-pad" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={s.label}>Copies</Text>
                                <TextInput style={s.input} placeholder="1" placeholderTextColor="#64748B" value={form.copies} onChangeText={v => update('copies', v)} keyboardType="number-pad" />
                            </View>
                        </View>

                        <Text style={s.label}>Shelf Location</Text>
                        <TextInput style={s.input} placeholder="e.g. A-12, B-3..." placeholderTextColor="#64748B" value={form.shelf_location} onChangeText={v => update('shelf_location', v)} />

                        <TouchableOpacity onPress={submit} disabled={saving}>
                            <LinearGradient colors={['#8B5CF6', '#6366F1']} style={s.submitBtn}>
                                {saving ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={s.submitBtnText}>📕 Register Book</Text>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </BlurViewCompat>
                </View>

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#8B5CF6', fontSize: 20, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    subtitle: { color: '#64748B', fontSize: 13, fontWeight: '600', marginBottom: 20, marginTop: 4 },

    formCard: { borderRadius: 24, overflow: 'hidden', boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    blurCard: { padding: 22, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    groupTitle: { fontSize: 15, fontWeight: '900', color: colors.text, marginBottom: 14 },

    label: { color: '#94A3B8', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, marginLeft: 2 },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 14 },
    pickerBox: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, overflow: 'hidden', marginBottom: 14 },
    picker: { color: colors.text, height: 50 },
    row2: { flexDirection: 'row', gap: 10 },
    divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginVertical: 16 },

    submitBtn: { borderRadius: 16, padding: 18, alignItems: 'center', marginTop: 6 },
    submitBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16, letterSpacing: 0.3 },
});
