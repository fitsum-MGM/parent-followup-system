import os

APP_JSX = r"d:\Project\eyu\mobile\App.jsx"

SCREENS = {
    "admin": ["AdminStudentsScreen", "AdminClassroomsScreen", "AdminSubjectsScreen", "AdminAcademicYearsScreen", "AdminTimetableScreen", "AdminAttendanceScreen", "AdminGradesScreen", "AdminBehaviorScreen", "AdminDisciplinaryScreen"],
    "principal": ["PrincipalAttendanceScreen", "PrincipalGradesScreen", "PrincipalStaffScreen", "PrincipalDisciplinaryScreen"],
    "depthead": ["DeptTeachersScreen", "DeptGradesScreen", "DeptSubjectsScreen", "DeptAnnouncementsScreen"],
    "teacher": ["TeacherStudentsScreen", "TeacherTimetableScreen", "TeacherExamsScreen", "TeacherDisciplinaryScreen", "TeacherAnnouncementsScreen"],
    "student": ["StudentMessagesScreen", "StudentTimetableScreen", "StudentExamsScreen", "StudentLibraryScreen"],
    "parent": ["ParentTimetableScreen", "ParentExamsScreen", "ParentDisciplinaryScreen", "ParentLibraryScreen"],
    "librarian": ["LibBooksScreen", "LibLoansScreen"]
}

with open(APP_JSX, 'r', encoding='utf-8') as f:
    content = f.read()

# Generate imports
imports_to_add = []
for folder, screens in SCREENS.items():
    for screen in screens:
        if f"import {screen} from" not in content:
            imports_to_add.append(f"import {screen} from './screens/{folder}/{screen}';")

if imports_to_add:
    # Insert imports before "const Stack = createNativeStackNavigator();"
    imports_str = "\n".join(imports_to_add) + "\n\n"
    content = content.replace("const Stack = createNativeStackNavigator();", imports_str + "const Stack = createNativeStackNavigator();")

# Generate Stack.Screens
stack_screens_to_add = {folder: [] for folder in SCREENS}

for folder, screens in SCREENS.items():
    for screen in screens:
        if f'name="{screen.replace("Screen", "")}"' not in content:
            stack_screens_to_add[folder].append(f'              <Stack.Screen name="{screen.replace("Screen", "")}" component={{{screen}}} />')

# Let's insert the new Stack.Screens right after the existing ones for each role
for k, v in stack_screens_to_add.items():
    if not v:
        continue
    
    # We find the role comment like "{/* Admin */}" or "{/* Principal */}" inside the Navigator
    # and find the end of that block. Actually, simpler: just inject it immediately after the comment line, or create a new comment.
    if k == "admin":
        content = content.replace("{/* Admin */}", "{/* Admin */}\n" + "\n".join(v))
    elif k == "teacher":
        content = content.replace("{/* Teacher */}", "{/* Teacher */}\n" + "\n".join(v))
    elif k == "student":
        content = content.replace("{/* Student */}", "{/* Student */}\n" + "\n".join(v))
    elif k == "parent":
        content = content.replace("{/* Parent */}", "{/* Parent */}\n" + "\n".join(v))
    elif k == "principal":
        content = content.replace("{/* Principal */}", "{/* Principal */}\n" + "\n".join(v))
    elif k == "depthead":
        content = content.replace("{/* Department Head */}", "{/* Department Head */}\n" + "\n".join(v))
    elif k == "librarian":
        content = content.replace("{/* Librarian */}", "{/* Librarian */}\n" + "\n".join(v))

with open(APP_JSX, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated App.jsx with new routes!")
