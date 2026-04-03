import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

export default function AdminEventsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: events = [], isLoading: loading } = useFetchData(['events'], '/communication/events/');
    const { mutate: createEvent } = useCreateData('/communication/events/', ['events']);

    const [title, setTitle] = useState('');
    const [description, setDesc] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [location, setLocation] = useState('');
    const [showForm, setShowForm] = useState(false);

    const submit = () => {
        if (!title || !date) return Alert.alert('Error', 'Title and date are required.');
        createEvent({ title, description, date, time, location }, {
            onSuccess: () => { Alert.alert('Success', 'Event created!'); setTitle(''); setDesc(''); setDate(''); setTime(''); setLocation(''); setShowForm(false); },
            onError: () => Alert.alert('Error', 'Failed to create event.')
        });
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#6366F1' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <View style={s.headerCenter}>
                    <Text style={s.headerIcon}>📅</Text>
                    <Text style={s.headerTitle}>School Events</Text>
                </View>
                <TouchableOpacity onPress={() => setShowForm(!showForm)} style={s.addBtn}>
                    <Text style={s.addBtnText}>{showForm ? '✕' : '+'}</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
                {showForm && (
                    <View style={s.formCard}>
                        <BlurViewCompat intensity={25} tint="dark" style={s.blurCard}>
                            <Text style={s.formTitle}>📅 Create Event</Text>
                            <TextInput style={s.input} placeholder="Event title..." placeholderTextColor="#64748B" value={title} onChangeText={setTitle} />
                            <View style={s.row2}>
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="YYYY-MM-DD" placeholderTextColor="#64748B" value={date} onChangeText={setDate} />
                                <TextInput style={[s.input, { flex: 1 }]} placeholder="HH:MM" placeholderTextColor="#64748B" value={time} onChangeText={setTime} />
                            </View>
                            <TextInput style={s.input} placeholder="Location..." placeholderTextColor="#64748B" value={location} onChangeText={setLocation} />
                            <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} placeholder="Description..." placeholderTextColor="#64748B" value={description} onChangeText={setDesc} multiline />
                            <TouchableOpacity onPress={submit}>
                                <LinearGradient colors={['#10B981', '#059669']} style={s.submitBtn}>
                                    <Text style={s.submitBtnText}>📅 Schedule Event</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </BlurViewCompat>
                    </View>
                )}

                <Text style={s.countText}>{events.length} event{events.length !== 1 ? 's' : ''}</Text>

                {loading ? (
                    <View style={s.center}><ActivityIndicator size="large" color="#818CF8" /></View>
                ) : events.length === 0 ? (
                    <View style={s.empty}>
                        <Text style={s.emptyIcon}>📅</Text>
                        <Text style={s.emptyText}>No events scheduled</Text>
                    </View>
                ) : (
                    events.map(ev => (
                        <View key={ev.id} style={s.eventCard}>
                            <BlurViewCompat intensity={25} tint="dark" style={s.blurEvent}>
                                <View style={s.eventHeader}>
                                    <Text style={s.eventTitle}>{ev.title}</Text>
                                    <View style={s.dateBadge}>
                                        <Text style={s.dateBadgeText}>{ev.date}</Text>
                                    </View>
                                </View>
                                {ev.time && <Text style={s.eventMeta}>🕐 {ev.time}</Text>}
                                {ev.location && <Text style={s.eventMeta}>📍 {ev.location}</Text>}
                                {ev.description && <Text style={s.eventDesc}>{ev.description}</Text>}
                            </BlurViewCompat>
                        </View>
                    ))
                )}

                
            </ScrollView>
        </View>
    );
}

const getStyles = (theme, colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.12 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 10 },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerIcon: { fontSize: 20 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: colors.text, letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.border, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    backText: { color: '#818CF8', fontSize: 20, fontWeight: '900' },
    addBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: '#10B981', borderRadius: 16 },
    addBtnText: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
    countText: { color: '#64748B', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, marginTop: 8 },

    formCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 20, boxShadow: '0px 6px 10px rgba(0,0,0,0.3)', elevation: 6 },
    blurCard: { padding: 20, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    formTitle: { fontSize: 16, fontWeight: '900', color: colors.text, marginBottom: 16 },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, color: colors.text, fontSize: 14, fontWeight: '600', marginBottom: 10 },
    row2: { flexDirection: 'row', gap: 10 },
    submitBtn: { borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 6 },
    submitBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15, letterSpacing: 0.3 },

    eventCard: { borderRadius: 20, overflow: 'hidden', marginBottom: 12, boxShadow: '0px 4px 8px rgba(0,0,0,0.25)', elevation: 5 },
    blurEvent: { padding: 18, backgroundColor: (theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)') },
    eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
    eventTitle: { fontSize: 16, fontWeight: '900', color: colors.text, flex: 1, marginRight: 10 },
    dateBadge: { backgroundColor: '#10B98120', borderWidth: 1, borderColor: '#10B98140', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
    dateBadgeText: { color: '#10B981', fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
    eventMeta: { color: '#64748B', fontSize: 12, fontWeight: '600', marginBottom: 4 },
    eventDesc: { color: '#94A3B8', fontSize: 13, fontWeight: '500', lineHeight: 20, marginTop: 6 },

    empty: { alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#64748B', fontSize: 16, fontWeight: '800' },
});
