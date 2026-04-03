import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData, useCreateData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const { width, height } = Dimensions.get('window');

// ─── Shared Header ────────────────────────────────────────────────────────────
export const ScreenHeader = ({ title, navigation }) => (
    <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
    </View>
);

export default function AdminAnnouncementsScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);
    const { data: announcements = [], isLoading: loading } = useFetchData(['announcements'], '/communication/announcements/');
    const { mutate: postAnn, isPending: submitting } = useCreateData('/communication/announcements/', ['announcements']);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    const handleSubmit = () => {
        if (!title || !content) { Alert.alert('Fill all fields'); return; }
        postAnn(
            { title, content, target_audience: 'ALL' },
            {
                onSuccess: () => { setTitle(''); setContent(''); Alert.alert('✅ Posted', 'Announcement published.'); },
                onError: () => Alert.alert('❌ Error', 'Could not post announcement.'),
            }
        );
    };

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { bottom: height * 0.1, right: -width * 0.2, backgroundColor: '#8B5CF6' }]} />

            <ScreenHeader title="Announcements" navigation={navigation} />

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <View style={s.contentPad}>
                    <Text style={s.sectionLabel}>Post New Announcement</Text>
                    <TextInput style={s.input} placeholder="Title" value={title} onChangeText={setTitle} placeholderTextColor="#64748B" />
                    <TextInput style={[s.input, { height: 120, textAlignVertical: 'top' }]}
                        placeholder="Content..." value={content} onChangeText={setContent} multiline placeholderTextColor="#64748B" />
                    <TouchableOpacity onPress={handleSubmit} disabled={submitting}>
                        <LinearGradient colors={['#4F46E5', '#3730A3']} style={s.submitBtn}>
                            {submitting ? <ActivityIndicator color="white" /> :
                                <Text style={s.submitBtnText}>Post Announcement</Text>}
                        </LinearGradient>
                    </TouchableOpacity>

                    <Text style={[s.sectionLabel, { marginTop: 32 }]}>Past Announcements</Text>
                    {loading ? <ActivityIndicator color="#4F46E5" /> :
                        announcements.map(ann => (
                            <View key={ann.id} style={s.annCardWrapper}>
                                <BlurViewCompat intensity={20} tint="dark" style={s.annCard}>
                                    <View style={s.annAccent} />
                                    <Text style={s.annTitle}>{ann.title}</Text>
                                    <Text style={s.annContent} numberOfLines={2}>{ann.content}</Text>
                                    <Text style={s.annDate}>{new Date(ann.created_at).toLocaleDateString()}</Text>
                                </BlurViewCompat>
                            </View>
                        ))
                    }
                </View>
                
            </ScrollView>
        </View>
    );
}

