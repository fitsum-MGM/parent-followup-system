import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import BlurViewCompat from '../../components/BlurViewCompat';
import { useFetchData } from '../../hooks/useApi';
import { useTheme } from '../../ThemeContext';

const TYPES = {
    POSITIVE: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', text: '#34d399', icon: 'â­ ï¸ ' },
    NEUTRAL: { bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.3)', text: '#94a3b8', icon: '📝' },
    NEGATIVE: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', text: '#f87171', icon: 'âš ï¸ ' }
};

export default function ParentNotesScreen({ navigation }) {
    const { theme, colors } = useTheme();
    const s = getStyles(theme, colors);

    const { data: notes = [], isLoading } = useFetchData(['behavior'], '/academics/behavior/');

    const sortedNotes = useMemo(() => {
        return [...notes].sort((a, b) => new Date(b.date_recorded) - new Date(a.date_recorded));
    }, [notes]);

    return (
        <View style={s.container}>
            <LinearGradient colors={['#b45309', '#022c22']} style={StyleSheet.absoluteFillObject} />
            <ScrollView contentContainerStyle={s.scroll} stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>

                <View style={s.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                        <Text style={s.backBtnText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={s.title}>Behavior Notes</Text>
                    <Text style={s.subtitle}>{sortedNotes.length} notes from teachers</Text>
                </View>

                {/* Info banner */}
                <BlurViewCompat intensity={30} tint="dark" style={s.infoBanner}>
                    <Text style={s.infoIcon}>📝</Text>
                    <Text style={s.infoText}>These are notes recorded by teachers regarding your child's classroom behavior.</Text>
                </BlurViewCompat>

                <View style={s.listContainer}>
                    {isLoading ? <ActivityIndicator size="large" color="#f59e0b" style={{ marginTop: 40 }} /> :
                        sortedNotes.length === 0 ? (
                            <View style={s.emptyState}>
                                <Text style={s.emptyIcon}>âœ¨</Text>
                                <Text style={s.emptyTitle}>No Notes Yet</Text>
                                <Text style={s.emptyText}>There are no behavioral notes to display.</Text>
                            </View>
                        ) :
                            sortedNotes.map((note) => {
                                const style = TYPES[note.note_type] || TYPES.NEUTRAL;

                                return (
                                    <View key={note.id} style={[s.card, { borderColor: style.border, backgroundColor: style.bg }]}>
                                        <View style={s.cardHeader}>
                                            <View style={s.titleFlex}>
                                                <Text style={s.typeIcon}>{style.icon}</Text>
                                                <Text style={[s.noteTypeTxt, { color: style.text }]}>{note.note_type}</Text>
                                            </View>
                                            <View>
                                                <Text style={s.dateTxt}>{new Date(note.date_recorded).toLocaleDateString()}</Text>
                                            </View>
                                        </View>

                                        <Text style={s.descTxt}>{note.description}</Text>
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
    subtitle: { fontSize: 13, color: '#fcd34d', marginTop: 4, fontWeight: 'bold' },

    infoBanner: { flexDirection: 'row', padding: 15, backgroundColor: 'rgba(0,0,0,0.3)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
    infoIcon: { fontSize: 20, marginRight: 10 },
    infoText: { color: '#cbd5e1', fontSize: 13, flex: 1, lineHeight: 18 },

    listContainer: { padding: 20 },

    emptyState: { alignItems: 'center', marginTop: 40 },
    emptyIcon: { fontSize: 40, marginBottom: 10 },
    emptyTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 5 },
    emptyText: { color: '#94a3b8', fontSize: 14 },

    card: { borderRadius: 16, padding: 16, marginBottom: 15, borderWidth: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)', paddingBottom: 10 },
    titleFlex: { flexDirection: 'row', alignItems: 'center' },
    typeIcon: { fontSize: 16, marginRight: 8 },
    noteTypeTxt: { fontSize: 16, fontWeight: '900', letterSpacing: 1 },
    dateTxt: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 'bold' },

    descTxt: { color: '#e2e8f0', fontSize: 14, lineHeight: 22 }
});
