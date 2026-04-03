import os

SCREENS_DIR = r"d:\Project\eyu\mobile\screens"

# Restore renamed files
parent_file = os.path.join(SCREENS_DIR, "parent")
if os.path.isfile(parent_file):
    os.rename(parent_file, os.path.join(SCREENS_DIR, "ParentAttendanceScreen.jsx"))
    print("Restored ParentAttendanceScreen.jsx")

student_file = os.path.join(SCREENS_DIR, "student")
if os.path.isfile(student_file):
    os.rename(student_file, os.path.join(SCREENS_DIR, "StudentAnnouncementsScreen.jsx"))
    print("Restored StudentAnnouncementsScreen.jsx")

# Create proper directories
os.makedirs(os.path.join(SCREENS_DIR, "parent"), exist_ok=True)
os.makedirs(os.path.join(SCREENS_DIR, "student"), exist_ok=True)
