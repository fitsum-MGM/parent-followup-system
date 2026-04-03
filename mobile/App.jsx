import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Platform, View } from 'react-native';
// Force dark background on web to remove white space
if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.style.backgroundColor = '#0F172A';
    document.body.style.backgroundColor = '#0F172A';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.overflow = 'hidden';
}


// Contexts
import { ThemeProvider } from './ThemeContext';
import { LanguageProvider } from './i18n';
import FloatingControls from './components/FloatingControls';

// Auth
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ProfileScreen from './screens/ProfileScreen';

// Parent screens
import ParentDashboard from './screens/ParentDashboard';
import ParentAttendanceScreen from './screens/parent/ParentAttendanceScreen';
import ParentGradesScreen from './screens/parent/ParentGradesScreen';
import ParentMessagesScreen from './screens/parent/ParentMessagesScreen';
import ParentNotesScreen from './screens/parent/ParentNotesScreen';

// Student screens
import StudentDashboard from './screens/StudentDashboard';
import StudentGradesScreen from './screens/student/StudentGradesScreen';
import StudentAnnouncementsScreen from './screens/student/StudentAnnouncementsScreen';

// Teacher screens
import TeacherDashboard from './screens/TeacherDashboard';
import TeacherAttendanceScreen from './screens/teacher/TeacherAttendanceScreen';
import TeacherGradesScreen from './screens/teacher/TeacherGradesScreen';
import TeacherBehaviorScreen from './screens/teacher/TeacherBehaviorScreen';
import TeacherMessagesScreen from './screens/teacher/TeacherMessagesScreen';
import TeacherOverviewScreen from './screens/teacher/TeacherOverviewScreen';
import TeacherEventsScreen from './screens/teacher/TeacherEventsScreen';

// Admin screens
import AdminDashboard from './screens/AdminDashboard';
import AdminUsersScreen from './screens/admin/AdminUsersScreen';
import AdminAnnouncementsScreen from './screens/admin/AdminAnnouncementsScreen';
import AdminOverviewScreen from './screens/admin/AdminOverviewScreen';
import AdminEventsScreen from './screens/admin/AdminEventsScreen';
import AdminExamsScreen from './screens/admin/AdminExamsScreen';
import AdminReportsScreen from './screens/admin/AdminReportsScreen';

import PrincipalDashboard from './screens/PrincipalDashboard';
import DeptHeadDashboard from './screens/DeptHeadDashboard';
import LibrarianDashboard from './screens/LibrarianDashboard';
import RegistrarDashboard from './screens/RegistrarDashboard';
import RegistrarStaffScreen from './screens/registrar/RegistrarStaffScreen';
import RegistrarClassesScreen from './screens/registrar/RegistrarClassesScreen';
import RegistrarSubjectsScreen from './screens/registrar/RegistrarSubjectsScreen';
import RegistrarStudentsScreen from './screens/registrar/RegistrarStudentsScreen';
import RegistrarSubjectPlanScreen from './screens/registrar/RegistrarSubjectPlanScreen';

// Shared screens
import EventsScreen from './screens/EventsScreen';

import AdminStudentsScreen from './screens/admin/AdminStudentsScreen';
import AdminClassroomsScreen from './screens/admin/AdminClassroomsScreen';
import AdminSubjectsScreen from './screens/admin/AdminSubjectsScreen';
import AdminAcademicYearsScreen from './screens/admin/AdminAcademicYearsScreen';
import AdminTimetableScreen from './screens/admin/AdminTimetableScreen';
import AdminAttendanceScreen from './screens/admin/AdminAttendanceScreen';
import AdminGradesScreen from './screens/admin/AdminGradesScreen';
import AdminBehaviorScreen from './screens/admin/AdminBehaviorScreen';
import AdminDisciplinaryScreen from './screens/admin/AdminDisciplinaryScreen';
import PrincipalAttendanceScreen from './screens/principal/PrincipalAttendanceScreen';
import PrincipalGradesScreen from './screens/principal/PrincipalGradesScreen';
import PrincipalStaffScreen from './screens/principal/PrincipalStaffScreen';
import PrincipalDisciplinaryScreen from './screens/principal/PrincipalDisciplinaryScreen';
import PrincipalStudentsScreen from './screens/principal/PrincipalStudentsScreen';
import PrincipalTimetableScreen from './screens/principal/PrincipalTimetableScreen';
import PrincipalMessagesScreen from './screens/principal/PrincipalMessagesScreen';
import PrincipalBehaviorScreen from './screens/principal/PrincipalBehaviorScreen';
import PrincipalAnnouncementsScreen from './screens/principal/PrincipalAnnouncementsScreen';
import PrincipalAcademicYearsScreen from './screens/principal/PrincipalAcademicYearsScreen';
import PrincipalEventsScreen from './screens/principal/PrincipalEventsScreen';
import PrincipalReportsScreen from './screens/principal/PrincipalReportsScreen';
import PrincipalStudentDetailScreen from './screens/principal/PrincipalStudentDetailScreen';
import DeptTeachersScreen from './screens/depthead/DeptTeachersScreen';
import DeptGradesScreen from './screens/depthead/DeptGradesScreen';
import DeptSubjectsScreen from './screens/depthead/DeptSubjectsScreen';
import DeptAnnouncementsScreen from './screens/depthead/DeptAnnouncementsScreen';
import DeptOverviewScreen from './screens/depthead/DeptOverviewScreen';
import TeacherStudentsScreen from './screens/teacher/TeacherStudentsScreen';
import TeacherTimetableScreen from './screens/teacher/TeacherTimetableScreen';
import TeacherExamsScreen from './screens/teacher/TeacherExamsScreen';
import TeacherDisciplinaryScreen from './screens/teacher/TeacherDisciplinaryScreen';
import TeacherAnnouncementsScreen from './screens/teacher/TeacherAnnouncementsScreen';
import StudentMessagesScreen from './screens/student/StudentMessagesScreen';
import StudentTimetableScreen from './screens/student/StudentTimetableScreen';
import StudentExamsScreen from './screens/student/StudentExamsScreen';
import StudentLibraryScreen from './screens/student/StudentLibraryScreen';
import StudentAttendanceScreen from './screens/student/StudentAttendanceScreen';
import StudentDisciplinaryScreen from './screens/student/StudentDisciplinaryScreen';
import StudentBehaviorScreen from './screens/student/StudentBehaviorScreen';
import ParentTimetableScreen from './screens/parent/ParentTimetableScreen';
import ParentExamsScreen from './screens/parent/ParentExamsScreen';
import ParentDisciplinaryScreen from './screens/parent/ParentDisciplinaryScreen';
import ParentLibraryScreen from './screens/parent/ParentLibraryScreen';
import ParentAnnouncementsScreen from './screens/parent/ParentAnnouncementsScreen';
import ParentBehaviorScreen from './screens/parent/ParentBehaviorScreen';
import LibBooksScreen from './screens/librarian/LibBooksScreen';
import LibLoansScreen from './screens/librarian/LibLoansScreen';
import LibOverviewScreen from './screens/librarian/LibOverviewScreen';
import LibAddBookScreen from './screens/librarian/LibAddBookScreen';

const Stack = createNativeStackNavigator();
const queryClient = new QueryClient();

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClient}>
          <View style={{ flex: 1, backgroundColor: '#0F172A', alignItems: 'center' }}>
            <View style={{ flex: 1, width: '100%', maxWidth: 500, backgroundColor: '#0F172A', overflow: 'hidden', boxShadow: Platform.OS === 'web' ? '0 0 20px rgba(0,0,0,0.5)' : 'none' }}>
              <NavigationContainer>
                <Stack.Navigator screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="Login" component={LoginScreen} />
                  <Stack.Screen name="Register" component={RegisterScreen} />
                  <Stack.Screen name="Profile" component={ProfileScreen} />

                  {/* Parent */}
                  <Stack.Screen name="ParentTimetable" component={ParentTimetableScreen} />
                  <Stack.Screen name="ParentExams" component={ParentExamsScreen} />
                  <Stack.Screen name="ParentDisciplinary" component={ParentDisciplinaryScreen} />
                  <Stack.Screen name="ParentLibrary" component={ParentLibraryScreen} />
                  <Stack.Screen name="ParentDashboard" component={ParentDashboard} />
                  <Stack.Screen name="ParentAttendance" component={ParentAttendanceScreen} />
                  <Stack.Screen name="ParentGrades" component={ParentGradesScreen} />
                  <Stack.Screen name="ParentMessages" component={ParentMessagesScreen} />
                  <Stack.Screen name="ParentNotes" component={ParentNotesScreen} />
                  <Stack.Screen name="ParentAnnouncements" component={ParentAnnouncementsScreen} />
                  <Stack.Screen name="ParentBehavior" component={ParentBehaviorScreen} />

                  {/* Student */}
                  <Stack.Screen name="StudentMessages" component={StudentMessagesScreen} />
                  <Stack.Screen name="StudentTimetable" component={StudentTimetableScreen} />
                  <Stack.Screen name="StudentExams" component={StudentExamsScreen} />
                  <Stack.Screen name="StudentLibrary" component={StudentLibraryScreen} />
                  <Stack.Screen name="StudentAttendance" component={StudentAttendanceScreen} />
                  <Stack.Screen name="StudentDisciplinary" component={StudentDisciplinaryScreen} />
                  <Stack.Screen name="StudentBehavior" component={StudentBehaviorScreen} />
                  <Stack.Screen name="StudentDashboard" component={StudentDashboard} />
                  <Stack.Screen name="StudentGrades" component={StudentGradesScreen} />
                  <Stack.Screen name="StudentAnnouncements" component={StudentAnnouncementsScreen} />

                  {/* Teacher */}
                  <Stack.Screen name="TeacherStudents" component={TeacherStudentsScreen} />
                  <Stack.Screen name="TeacherTimetable" component={TeacherTimetableScreen} />
                  <Stack.Screen name="TeacherExams" component={TeacherExamsScreen} />
                  <Stack.Screen name="TeacherDisciplinary" component={TeacherDisciplinaryScreen} />
                  <Stack.Screen name="TeacherAnnouncements" component={TeacherAnnouncementsScreen} />
                  <Stack.Screen name="TeacherDashboard" component={TeacherDashboard} />
                  <Stack.Screen name="TeacherAttendance" component={TeacherAttendanceScreen} />
                  <Stack.Screen name="TeacherGrades" component={TeacherGradesScreen} />
                  <Stack.Screen name="TeacherBehavior" component={TeacherBehaviorScreen} />
                  <Stack.Screen name="TeacherMessages" component={TeacherMessagesScreen} />
                  <Stack.Screen name="TeacherOverview" component={TeacherOverviewScreen} />
                  <Stack.Screen name="TeacherEvents" component={TeacherEventsScreen} />

                  {/* Admin */}
                  <Stack.Screen name="AdminStudents" component={AdminStudentsScreen} />
                  <Stack.Screen name="AdminClassrooms" component={AdminClassroomsScreen} />
                  <Stack.Screen name="AdminSubjects" component={AdminSubjectsScreen} />
                  <Stack.Screen name="AdminAcademicYears" component={AdminAcademicYearsScreen} />
                  <Stack.Screen name="AdminTimetable" component={AdminTimetableScreen} />
                  <Stack.Screen name="AdminAttendance" component={AdminAttendanceScreen} />
                  <Stack.Screen name="AdminGrades" component={AdminGradesScreen} />
                  <Stack.Screen name="AdminBehavior" component={AdminBehaviorScreen} />
                  <Stack.Screen name="AdminDisciplinary" component={AdminDisciplinaryScreen} />
                  <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
                  <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
                  <Stack.Screen name="AdminAnnouncements" component={AdminAnnouncementsScreen} />
                  <Stack.Screen name="AdminOverview" component={AdminOverviewScreen} />
                  <Stack.Screen name="AdminEvents" component={AdminEventsScreen} />
                  <Stack.Screen name="AdminExams" component={AdminExamsScreen} />
                  <Stack.Screen name="AdminReports" component={AdminReportsScreen} />

                  {/* Principal */}
                  <Stack.Screen name="PrincipalStudents" component={PrincipalStudentsScreen} />
                  <Stack.Screen name="PrincipalTimetable" component={PrincipalTimetableScreen} />
                  <Stack.Screen name="PrincipalAttendance" component={PrincipalAttendanceScreen} />
                  <Stack.Screen name="PrincipalGrades" component={PrincipalGradesScreen} />
                  <Stack.Screen name="PrincipalStaff" component={PrincipalStaffScreen} />
                  <Stack.Screen name="PrincipalDisciplinary" component={PrincipalDisciplinaryScreen} />
                  <Stack.Screen name="PrincipalBehavior" component={PrincipalBehaviorScreen} />
                  <Stack.Screen name="PrincipalAnnouncements" component={PrincipalAnnouncementsScreen} />
                  <Stack.Screen name="PrincipalMessages" component={PrincipalMessagesScreen} />
                  <Stack.Screen name="PrincipalDashboard" component={PrincipalDashboard} />
                  <Stack.Screen name="PrincipalAcademicYears" component={PrincipalAcademicYearsScreen} />
                  <Stack.Screen name="PrincipalEvents" component={PrincipalEventsScreen} />
                  <Stack.Screen name="PrincipalReports" component={PrincipalReportsScreen} />
                  <Stack.Screen name="PrincipalStudentDetail" component={PrincipalStudentDetailScreen} />

                  {/* Department Head */}
                  <Stack.Screen name="DeptTeachers" component={DeptTeachersScreen} />
                  <Stack.Screen name="DeptGrades" component={DeptGradesScreen} />
                  <Stack.Screen name="DeptSubjects" component={DeptSubjectsScreen} />
                  <Stack.Screen name="DeptAnnouncements" component={DeptAnnouncementsScreen} />
                  <Stack.Screen name="DeptOverview" component={DeptOverviewScreen} />
                  <Stack.Screen name="DeptHeadDashboard" component={DeptHeadDashboard} />

                  {/* Librarian */}
                  <Stack.Screen name="LibBooks" component={LibBooksScreen} />
                  <Stack.Screen name="LibLoans" component={LibLoansScreen} />
                  <Stack.Screen name="LibOverview" component={LibOverviewScreen} />
                  <Stack.Screen name="LibAddBook" component={LibAddBookScreen} />
                  <Stack.Screen name="LibrarianDashboard" component={LibrarianDashboard} />

                  {/* Registrar */}
                  <Stack.Screen name="RegistrarStaff" component={RegistrarStaffScreen} />
                  <Stack.Screen name="RegistrarClasses" component={RegistrarClassesScreen} />
                  <Stack.Screen name="RegistrarSubjects" component={RegistrarSubjectsScreen} />
                  <Stack.Screen name="RegistrarStudents" component={RegistrarStudentsScreen} />
                  <Stack.Screen name="RegistrarSubjectPlan" component={RegistrarSubjectPlanScreen} />
                  <Stack.Screen name="RegistrarDashboard" component={RegistrarDashboard} />

                  {/* Global/Shared App Screens */}
                  <Stack.Screen name="Events" component={EventsScreen} />
                </Stack.Navigator>
                <FloatingControls />
              </NavigationContainer>
            </View>
          </View>
        </QueryClientProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
