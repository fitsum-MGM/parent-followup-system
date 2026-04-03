import os

SCREENS_DIR = r"d:\Project\eyu\mobile\screens"

# (screen_name, title_display, icon, accent_color, gradient, endpoint, query_key, render_fn)
SCREENS = [
    # Admin
    ("admin/AdminStudentsScreen", "Students", "🎓", "#3B82F6", ["#1E3A8A", "#0F172A"], "/users/students/", ["adminStudents"], "user"),
    ("admin/AdminClassroomsScreen", "Classrooms", "🏫", "#06B6D4", ["#164E63", "#0F172A"], "/academics/classrooms/", ["classrooms"], "classroom"),
    ("admin/AdminSubjectsScreen", "Subjects", "📚", "#10B981", ["#064E3B", "#0F172A"], "/academics/subjects/", ["subjects"], "subject"),
    ("admin/AdminAcademicYearsScreen", "Academic Years", "📅", "#F59E0B", ["#451A03", "#0F172A"], "/academics/academic-years/", ["academicYears"], "academicYear"),
    ("admin/AdminTimetableScreen", "Timetable", "⌚", "#8B5CF6", ["#2E1065", "#0F172A"], "/academics/timetable/", ["timetable"], "timetable"),
    ("admin/AdminAttendanceScreen", "Attendance", "✅", "#22C55E", ["#052E16", "#0F172A"], "/academics/attendance/", ["adminAttendance"], "attendance"),
    ("admin/AdminGradesScreen", "Grades", "📈", "#EC4899", ["#500724", "#0F172A"], "/academics/grades/", ["adminGrades"], "grade"),
    ("admin/AdminBehaviorScreen", "Behavior Notes", "🛑", "#EF4444", ["#450A0A", "#0F172A"], "/academics/behavior/", ["behavior"], "behavior"),
    ("admin/AdminDisciplinaryScreen", "Disciplinary", "⚖️", "#F97316", ["#431407", "#0F172A"], "/academics/disciplinary/", ["disciplinary"], "disciplinary"),
    # Principal
    ("principal/PrincipalAttendanceScreen", "Attendance", "✅", "#10B981", ["#052E16", "#0F172A"], "/academics/attendance/", ["principalAttendance"], "attendance"),
    ("principal/PrincipalGradesScreen", "Grades", "📈", "#F59E0B", ["#451A03", "#0F172A"], "/academics/grades/", ["principalGrades"], "grade"),
    ("principal/PrincipalStaffScreen", "Staff Members", "👩‍🏫", "#3B82F6", ["#1E3A8A", "#0F172A"], "/users/list/", ["staff"], "user"),
    ("principal/PrincipalDisciplinaryScreen", "Disciplinary", "⚖️", "#EF4444", ["#450A0A", "#0F172A"], "/academics/disciplinary/", ["principalDisciplinary"], "disciplinary"),
    # DeptHead
    ("depthead/DeptTeachersScreen", "Department Teachers", "👨‍🏫", "#06B6D4", ["#042F2E", "#0F172A"], "/users/list/", ["deptTeachers"], "user"),
    ("depthead/DeptGradesScreen", "Department Grades", "📈", "#8B5CF6", ["#2E1065", "#0F172A"], "/academics/grades/", ["deptGrades"], "grade"),
    ("depthead/DeptSubjectsScreen", "Subjects", "📚", "#10B981", ["#052E16", "#0F172A"], "/academics/subjects/", ["deptSubjects"], "subject"),
    ("depthead/DeptAnnouncementsScreen", "Announcements", "📢", "#F59E0B", ["#451A03", "#0F172A"], "/communication/announcements/", ["deptAnnouncements"], "announcement"),
    # Teacher
    ("teacher/TeacherStudentsScreen", "My Students", "🎓", "#F43F5E", ["#4C0519", "#0F172A"], "/users/students/", ["teacherStudents"], "user"),
    ("teacher/TeacherTimetableScreen", "My Timetable", "⌚", "#A855F7", ["#2E1065", "#0F172A"], "/academics/timetable/", ["teacherTimetable"], "timetable"),
    ("teacher/TeacherExamsScreen", "Exams", "📝", "#F97316", ["#431407", "#0F172A"], "/academics/exams/", ["teacherExams"], "exam"),
    ("teacher/TeacherDisciplinaryScreen", "Disciplinary", "⚖️", "#EF4444", ["#450A0A", "#0F172A"], "/academics/disciplinary/", ["teacherDisciplinary"], "disciplinary"),
    ("teacher/TeacherAnnouncementsScreen", "Announcements", "📢", "#6366F1", ["#1E1B4B", "#0F172A"], "/communication/announcements/", ["teacherAnnouncements"], "announcement"),
    # Student
    ("student/StudentMessagesScreen", "My Messages", "💬", "#06B6D4", ["#042F2E", "#0F172A"], "/communication/messages/", ["studentMessages"], "message"),
    ("student/StudentTimetableScreen", "My Timetable", "⌚", "#F59E0B", ["#451A03", "#0F172A"], "/academics/timetable/", ["studentTimetable"], "timetable"),
    ("student/StudentExamsScreen", "Exams", "📝", "#D946EF", ["#4A044E", "#0F172A"], "/academics/exams/", ["studentExams"], "exam"),
    ("student/StudentLibraryScreen", "Library Loans", "📚", "#F43F5E", ["#4C0519", "#0F172A"], "/library/loans/", ["studentLoans"], "loan"),
    # Parent
    ("parent/ParentTimetableScreen", "Class Timetable", "⌚", "#14B8A6", ["#042F2E", "#0F172A"], "/academics/timetable/", ["parentTimetable"], "timetable"),
    ("parent/ParentExamsScreen", "Exam Schedule", "📋", "#8B5CF6", ["#2E1065", "#0F172A"], "/academics/exams/", ["parentExams"], "exam"),
    ("parent/ParentDisciplinaryScreen", "Disciplinary", "⚖️", "#EF4444", ["#450A0A", "#0F172A"], "/academics/disciplinary/", ["parentDisciplinary"], "disciplinary"),
    ("parent/ParentLibraryScreen", "Library", "📚", "#F43F5E", ["#4C0519", "#0F172A"], "/library/loans/", ["parentLoans"], "loan"),
    # Librarian
    ("librarian/LibBooksScreen", "Book Inventory", "📚", "#F43F5E", ["#4C0519", "#0F172A"], "/library/books/", ["libBooks"], "book"),
    ("librarian/LibLoansScreen", "Active Loans", "📖", "#F59E0B", ["#451A03", "#0F172A"], "/library/loans/", ["libLoans"], "loan"),
]

def render_card(render_type):
    """Return a render body based on item type."""
    if render_type == "user":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <LinearGradient colors={[ACCENT, ACCENT + '88']} style={s.avatar}>
                        <Text style={s.avatarTxt}>{(item.first_name?.[0] || item.username?.[0] || '?').toUpperCase()}</Text>
                    </LinearGradient>
                    <View style={s.info}>
                        <Text style={s.title}>{item.first_name ? `${item.first_name} ${item.last_name}` : item.username}</Text>
                        <Text style={s.sub}>@{item.username}</Text>
                        {item.role && <Text style={[s.badge, { borderColor: ACCENT + '44', color: ACCENT }]}>{item.role}</Text>}
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "attendance":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <View style={[s.statusDot, { backgroundColor: item.status === 'PRESENT' ? '#10B981' : item.status === 'ABSENT' ? '#EF4444' : '#F59E0B' }]} />
                    <View style={s.info}>
                        <Text style={s.title}>{item.student_name || `Student #${item.student}`}</Text>
                        <Text style={s.sub}>{item.date} • {item.subject_name || item.subject || 'General'}</Text>
                        <Text style={[s.badge, { borderColor: item.status === 'PRESENT' ? '#10B98144' : '#EF444444', color: item.status === 'PRESENT' ? '#10B981' : '#EF4444' }]}>{item.status}</Text>
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "grade":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <LinearGradient colors={[parseFloat(item.score) >= 50 ? '#10B981' : '#EF4444', '#0F172A']} style={s.scoreBox}>
                        <Text style={s.scoreVal}>{item.score}</Text>
                    </LinearGradient>
                    <View style={s.info}>
                        <Text style={s.title}>{item.student_name || `Student #${item.student}`}</Text>
                        <Text style={s.sub}>{item.subject_name || item.subject} • {item.exam_type || 'Grade'}</Text>
                        <Text style={s.subMuted}>Academic Year: {item.academic_year || '—'}</Text>
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "timetable":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <LinearGradient colors={[ACCENT, ACCENT + '55']} style={s.timeBox}>
                        <Text style={s.timeDay}>{(item.day_of_week || '').slice(0, 3).toUpperCase()}</Text>
                        <Text style={s.timeVal}>{item.start_time?.slice(0,5) || '--'}</Text>
                    </LinearGradient>
                    <View style={s.info}>
                        <Text style={s.title}>{item.subject_name || item.subject || 'Subject'}</Text>
                        <Text style={s.sub}>{item.teacher_name || ''} • Room {item.room || '?'}</Text>
                        <Text style={s.subMuted}>{item.start_time?.slice(0,5)} – {item.end_time?.slice(0,5)} • {item.classroom_name || item.classroom || ''}</Text>
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "exam":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.subject_name || item.subject || 'Exam'}</Text>
                <Text style={s.sub}>{item.exam_type} • {item.date}</Text>
                <View style={s.rowTags}>
                    {item.duration && <Text style={s.tag}>⏱ {item.duration} min</Text>}
                    {item.classroom_name && <Text style={s.tag}>🏫 {item.classroom_name}</Text>}
                    {item.max_score && <Text style={s.tag}>Max: {item.max_score} pts</Text>}
                </View>
            </BlurView>
        </View>"""
    elif render_type == "behavior":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.student_name || `Student #${item.student}`}</Text>
                <Text style={s.sub}>{item.date} • {item.note_type || 'Note'}</Text>
                <Text style={s.desc} numberOfLines={3}>{item.description}</Text>
            </BlurView>
        </View>"""
    elif render_type == "disciplinary":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <Text style={s.sevIcon}>{item.severity === 'HIGH' ? '🔴' : item.severity === 'MEDIUM' ? '🟡' : '🟢'}</Text>
                    <View style={s.info}>
                        <Text style={s.title}>{item.student_name || `Student #${item.student}`}</Text>
                        <Text style={s.sub}>{item.date} • {item.severity}</Text>
                        <Text style={s.desc} numberOfLines={2}>{item.description}</Text>
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "announcement":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.title}</Text>
                <Text style={s.desc} numberOfLines={4}>{item.content}</Text>
                <Text style={s.subMuted}>{new Date(item.created_at).toLocaleDateString()}</Text>
            </BlurView>
        </View>"""
    elif render_type == "classroom":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.name}</Text>
                <Text style={s.sub}>Grade {item.grade_level} • Capacity: {item.capacity}</Text>
                <Text style={s.subMuted}>{item.academic_year_name || item.academic_year || ''}</Text>
            </BlurView>
        </View>"""
    elif render_type == "subject":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.name}</Text>
                {item.code && <Text style={s.sub}>Code: {item.code}</Text>}
                {item.description && <Text style={s.desc} numberOfLines={2}>{item.description}</Text>}
            </BlurView>
        </View>"""
    elif render_type == "academicYear":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <View style={s.info}>
                        <Text style={s.title}>{item.name}</Text>
                        <Text style={s.sub}>{item.start_date} → {item.end_date}</Text>
                        {item.is_current && <Text style={[s.badge, { borderColor: '#10B98144', color: '#10B981' }]}>✓ Current Year</Text>}
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "message":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <View style={s.row}>
                    <LinearGradient colors={[ACCENT, ACCENT + '88']} style={s.avatar}>
                        <Text style={s.avatarTxt}>{(item.sender_name?.[0] || 'M').toUpperCase()}</Text>
                    </LinearGradient>
                    <View style={s.info}>
                        <Text style={s.title}>{item.sender_name || 'Unknown'}</Text>
                        <Text style={s.desc} numberOfLines={2}>{item.content}</Text>
                        <Text style={s.subMuted}>{new Date(item.sent_at || item.created_at).toLocaleDateString()}</Text>
                    </View>
                </View>
            </BlurView>
        </View>"""
    elif render_type == "book":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.title}</Text>
                <Text style={s.sub}>{item.author}</Text>
                <View style={s.rowTags}>
                    <Text style={[s.tag, { color: item.available_copies > 0 ? '#10B981' : '#EF4444', borderColor: item.available_copies > 0 ? '#10B98144' : '#EF444444' }]}>
                        {item.available_copies}/{item.total_copies} Available
                    </Text>
                    {item.isbn && <Text style={s.tag}>ISBN: {item.isbn}</Text>}
                </View>
            </BlurView>
        </View>"""
    elif render_type == "loan":
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                <Text style={s.title}>{item.book_title || `Book #${item.book}`}</Text>
                <Text style={s.sub}>{item.student_name || ''} • Due: {item.due_date}</Text>
                <View style={s.rowTags}>
                    <Text style={[s.tag, { color: item.status === 'OVERDUE' ? '#EF4444' : item.status === 'RETURNED' ? '#10B981' : '#F59E0B', borderColor: item.status === 'OVERDUE' ? '#EF444444' : '#10B98144' }]}>{item.status}</Text>
                    <Text style={s.tag}>Borrowed: {item.borrowed_at?.slice(0,10)}</Text>
                </View>
            </BlurView>
        </View>"""
    else:
        return """        <View style={s.cardWrapper}>
            <BlurView intensity={25} tint="dark" style={s.card}>
                <View style={s.cardAccent} />
                {Object.entries(item)
                    .filter(([k,v]) => !['id','created_at','updated_at','password'].includes(k) && (typeof v==='string'||typeof v==='number'))
                    .slice(0, 5)
                    .map(([key, val], idx) => (
                    <Text key={key} style={idx===0 ? s.title : s.desc}>
                        {idx===0 ? val : `${key.replace(/_/g,' ').toUpperCase()}: ${val}`}
                    </Text>
                ))}
            </BlurView>
        </View>"""

def generate_screen(path, title, icon, accent, gradient, endpoint, qkey, rtype):
    component_name = os.path.basename(path)
    qkey_str = ", ".join(f'"{k}"' for k in qkey)
    card = render_card(rtype)
    # Replace ACCENT placeholder in card with actual accent color
    card = card.replace("ACCENT", f"'{accent}'")

    return f"""import React from 'react';
import {{ View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Dimensions }} from 'react-native';
import {{ LinearGradient }} from 'expo-linear-gradient';
import {{ BlurView }} from 'expo-blur';
import {{ useFetchData }} from '../../hooks/useApi';

const {{ width, height }} = Dimensions.get('window');

export default function {component_name}({{ navigation }}) {{
    const {{ data: items = [], isLoading: loading }} = useFetchData([{qkey_str}], '{endpoint}');

    const renderItem = ({{ item }}) => (
{card}
    );

    return (
        <View style={{s.container}}>
            <LinearGradient colors={{['{gradient[0]}', '{gradient[1]}']}} style={{StyleSheet.absoluteFillObject}} />
            <View style={{[s.ambientOrb, {{ top: -height * 0.1, left: -width * 0.2, backgroundColor: '{accent}' }}]}} />

            <View style={{s.header}}>
                <TouchableOpacity onPress={{() => navigation.goBack()}} style={{s.backBtn}}>
                    <Text style={{s.backText}}>←</Text>
                </TouchableOpacity>
                <View style={{s.headerCenter}}>
                    <Text style={{s.headerIcon}}>{icon}</Text>
                    <Text style={{s.headerTitle}}>{title}</Text>
                </View>
                <View style={{{{ width: 44 }}}} />
            </View>

            {{loading ? (
                <View style={{s.center}}>
                    <ActivityIndicator size="large" color="{accent}" style={{{{ transform: [{{ scale: 1.5 }}] }}}} />
                </View>
            ) : (
                <FlatList
                    data={{items}}
                    keyExtractor={{item => item.id?.toString() || Math.random().toString()}}
                    renderItem={{renderItem}}
                    contentContainerStyle={{s.list}}
                    showsVerticalScrollIndicator={{false}}
                    ListHeaderComponent={{
                        <Text style={{s.countText}}>{{items.length}} record{{items.length !== 1 ? 's' : ''}}</Text>
                    }}
                    ListEmptyComponent={{
                        <View style={{s.empty}}>
                            <Text style={{s.emptyIcon}}>{icon}</Text>
                            <Text style={{s.emptyText}}>No {title.lower()} found</Text>
                        </View>
                    }}
                />
            )}}
        </View>
    );
}}

const s = StyleSheet.create({{
    container: {{ flex: 1, backgroundColor: '#0F172A' }},
    ambientOrb: {{ position: 'absolute', width: height * 0.4, height: height * 0.4, borderRadius: height * 0.2, opacity: 0.15 }},

    header: {{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 }},
    headerCenter: {{ flexDirection: 'row', alignItems: 'center', gap: 8 }},
    headerIcon: {{ fontSize: 20 }},
    headerTitle: {{ fontSize: 20, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 }},
    backBtn: {{ width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }},
    backText: {{ color: '{accent}', fontSize: 20, fontWeight: '900' }},

    center: {{ flex: 1, justifyContent: 'center', alignItems: 'center' }},
    list: {{ padding: 20, paddingBottom: 80 }},
    countText: {{ color: '#64748B', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }},

    cardWrapper: {{ borderRadius: 20, overflow: 'hidden', marginBottom: 14, shadowColor: '#000', shadowOffset: {{ width: 0, height: 6 }}, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6 }},
    card: {{ padding: 18, backgroundColor: 'rgba(255,255,255,0.03)', position: 'relative' }},
    cardAccent: {{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 4, backgroundColor: '{accent}' }},

    row: {{ flexDirection: 'row', alignItems: 'center', gap: 14 }},
    rowTags: {{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }},
    info: {{ flex: 1 }},

    avatar: {{ width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' }},
    avatarTxt: {{ color: '#FFF', fontWeight: '900', fontSize: 18 }},

    scoreBox: {{ width: 58, height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center' }},
    scoreVal: {{ color: '#FFF', fontWeight: '900', fontSize: 18 }},

    timeBox: {{ width: 58, height: 58, borderRadius: 18, justifyContent: 'center', alignItems: 'center' }},
    timeDay: {{ color: 'rgba(255,255,255,0.7)', fontWeight: '800', fontSize: 10, letterSpacing: 1 }},
    timeVal: {{ color: '#FFF', fontWeight: '900', fontSize: 16 }},

    statusDot: {{ width: 14, height: 14, borderRadius: 7, marginRight: 2 }},
    sevIcon: {{ fontSize: 24, marginRight: 4 }},

    title: {{ fontSize: 16, fontWeight: '900', color: '#FFFFFF', marginBottom: 4, letterSpacing: -0.2 }},
    sub: {{ fontSize: 12, color: '#94A3B8', fontWeight: '700', marginBottom: 4 }},
    subMuted: {{ fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 4 }},
    desc: {{ fontSize: 13, color: '#CBD5E1', lineHeight: 20, fontWeight: '500', marginTop: 4 }},
    badge: {{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, fontSize: 11, fontWeight: '800', marginTop: 6 }},
    tag: {{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', color: '#94A3B8', fontSize: 11, fontWeight: '700' }},

    empty: {{ alignItems: 'center', marginTop: 100 }},
    emptyIcon: {{ fontSize: 60, marginBottom: 14 }},
    emptyText: {{ color: '#64748B', fontSize: 16, fontWeight: '800' }},
}});
"""

for (path, title, icon, accent, gradient, endpoint, qkey, rtype) in SCREENS:
    full_dir = os.path.join(SCREENS_DIR, os.path.dirname(path))
    os.makedirs(full_dir, exist_ok=True)
    filename = os.path.basename(path) + ".jsx"
    file_path = os.path.join(SCREENS_DIR, path + ".jsx")
    content = generate_screen(path, title, icon, accent, gradient, endpoint, qkey, rtype)
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"✓ Rewrote {path}.jsx")

print("\nAll screens rewritten successfully!")
