import os

SCREENS_DIR = r"d:\Project\eyu\mobile\screens"

SCREENS = {
    "admin": [
        ("AdminStudentsScreen", "students", "/users/students/"),
        ("AdminClassroomsScreen", "classrooms", "/academics/classrooms/"),
        ("AdminSubjectsScreen", "subjects", "/academics/subjects/"),
        ("AdminAcademicYearsScreen", "academicYears", "/academics/academic-years/"),
        ("AdminTimetableScreen", "timetable", "/academics/timetable/"),
        ("AdminAttendanceScreen", "attendance", "/academics/attendance/"),
        ("AdminGradesScreen", "grades", "/academics/grades/"),
        ("AdminBehaviorScreen", "behavior", "/academics/behavior/"),
        ("AdminDisciplinaryScreen", "disciplinary", "/academics/disciplinary/"),
    ],
    "principal": [
        ("PrincipalAttendanceScreen", "attendance", "/academics/attendance/"),
        ("PrincipalGradesScreen", "grades", "/academics/grades/"),
        ("PrincipalStaffScreen", "staff", "/users/list/"),
        ("PrincipalDisciplinaryScreen", "disciplinary", "/academics/disciplinary/"),
    ],
    "depthead": [
        ("DeptTeachersScreen", "teachers", "/users/list/"),
        ("DeptGradesScreen", "grades", "/academics/grades/"),
        ("DeptSubjectsScreen", "subjects", "/academics/subjects/"),
        ("DeptAnnouncementsScreen", "announcements", "/communication/announcements/"),
    ],
    "teacher": [
        ("TeacherStudentsScreen", "students", "/users/students/"),
        ("TeacherTimetableScreen", "timetable", "/academics/timetable/"),
        ("TeacherExamsScreen", "exams", "/academics/exams/"),
        ("TeacherDisciplinaryScreen", "disciplinary", "/academics/disciplinary/"),
        ("TeacherAnnouncementsScreen", "announcements", "/communication/announcements/"),
    ],
    "student": [
        ("StudentMessagesScreen", "messages", "/communication/messages/"),
        ("StudentTimetableScreen", "timetable", "/academics/timetable/"),
        ("StudentExamsScreen", "exams", "/academics/exams/"),
        ("StudentLibraryScreen", "library", "/library/loans/"),
    ],
    "parent": [
        ("ParentTimetableScreen", "timetable", "/academics/timetable/"),
        ("ParentExamsScreen", "exams", "/academics/exams/"),
        ("ParentDisciplinaryScreen", "disciplinary", "/academics/disciplinary/"),
        ("ParentLibraryScreen", "library", "/library/loans/"),
    ],
    "librarian": [
        ("LibBooksScreen", "books", "/library/books/"),
        ("LibLoansScreen", "loans", "/library/loans/"),
    ]
}

TEMPLATE = """import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useFetchData } from '../../hooks/useApi';

const { width, height } = Dimensions.get('window');

// Automatically generated screen for {NAME}
export default function {NAME}({ navigation }) {
    const { data: items = [], isLoading: loading } = useFetchData(['{QUERY_KEY}'], '{ENDPOINT}');

    const renderItem = ({ item }) => (
        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                {Object.entries(item)
                    .filter(([k, v]) => !['id', 'created_at', 'updated_at', 'password'].includes(k) && (typeof v === 'string' || typeof v === 'number'))
                    .map(([key, val], idx) => (
                    <Text key={key} style={idx === 0 ? s.title : s.desc}>
                        {idx === 0 ? val : `${key.replace(/_/g, ' ').toUpperCase()}: ${val}`}
                    </Text>
                ))}
            </BlurView>
        </View>
    );

    return (
        <View style={s.container}>
            <LinearGradient colors={['#1E1B4B', '#0F172A']} style={StyleSheet.absoluteFillObject} />
            <View style={[s.ambientOrb, { top: -height * 0.1, left: -width * 0.2, backgroundColor: '#6366F1' }]} />
            <View style={[s.ambientOrb, { bottom: height * 0.1, right: -width * 0.2, backgroundColor: '#A855F7' }]} />

            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                    <Text style={s.backText}>←</Text>
                </TouchableOpacity>
                <Text style={s.headerTitle}>{NAME.replace('Screen', '').replace(/([A-Z])/g, ' $1').trim()}</Text>
                <View style={{ width: 44 }} />
            </View>

            {loading ? (
                <View style={s.center}>
                    <ActivityIndicator size="large" color="#8B5CF6" style={{ transform: [{ scale: 1.5 }] }} />
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={item => item.id?.toString() || Math.random().toString()}
                    renderItem={renderItem}
                    contentContainerStyle={s.list}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={s.empty}>
                            <Text style={s.emptyIcon}>📭</Text>
                            <Text style={s.emptyText}>No data available</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A' },
    ambientOrb: { position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 },

    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
    headerTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
    backText: { color: '#C4B5FD', fontSize: 20, fontWeight: '900' },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    list: { padding: 20 },

    cardWrapper: { borderRadius: 20, overflow: 'hidden', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 },
    card: { padding: 20, backgroundColor: 'rgba(255,255,255,0.03)', position: 'relative' },
    cardAccent: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '#8B5CF6' },
    
    title: { fontSize: 18, fontWeight: '900', color: '#FFFFFF', marginBottom: 8, letterSpacing: -0.2 },
    desc: { fontSize: 11, color: '#CBD5E1', fontWeight: '700', marginTop: 3, letterSpacing: 0.5 },

    empty: { alignItems: 'center', marginTop: 100 },
    emptyIcon: { fontSize: 60, marginBottom: 14 },
    emptyText: { color: '#C4B5FD', fontSize: 16, fontWeight: '800' },
});
"""

for folder, screens in SCREENS.items():
    folder_path = os.path.join(SCREENS_DIR, folder)
    os.makedirs(folder_path, exist_ok=True)
    for name, query_key, endpoint in screens:
        file_path = os.path.join(folder_path, f"{name}.jsx")
        if not os.path.exists(file_path):
            content = TEMPLATE.replace("{NAME}", name).replace("{QUERY_KEY}", query_key).replace("{ENDPOINT}", endpoint)
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Generated {name}.jsx in {folder}")
