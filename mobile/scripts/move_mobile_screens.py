import os
import glob
import shutil

MOBILE_SCREENS_DIR = r"d:\Project\eyu\mobile\screens"
PARENT_DIR = os.path.join(MOBILE_SCREENS_DIR, "parent")
STUDENT_DIR = os.path.join(MOBILE_SCREENS_DIR, "student")

for f in glob.glob(os.path.join(MOBILE_SCREENS_DIR, "Parent*.jsx")):
    if os.path.basename(f) != "ParentDashboard.jsx":
        try:
            shutil.move(f, os.path.join(PARENT_DIR, os.path.basename(f)))
            print(f"Moved {os.path.basename(f)}")
        except Exception as e:
            print(f"Failed to move {os.path.basename(f)}: {e}")

for f in glob.glob(os.path.join(MOBILE_SCREENS_DIR, "Student*.jsx")):
    if os.path.basename(f) != "StudentDashboard.jsx":
        try:
            shutil.move(f, os.path.join(STUDENT_DIR, os.path.basename(f)))
            print(f"Moved {os.path.basename(f)}")
        except Exception as e:
            print(f"Failed to move {os.path.basename(f)}: {e}")
