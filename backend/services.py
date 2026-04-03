from django.core.exceptions import ObjectDoesNotExist
from users.models import User
from students.models import Student
from academics.models import Attendance, Grade, BehaviorNote
from communication.models import Announcement, Event
from datetime import date

# --------------------------
# User Services
# --------------------------
def get_user_by_id(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None

def get_all_users(role=None):
    if role:
        return User.objects.filter(role=role)
    return User.objects.all()

# --------------------------
# Student Services
# --------------------------
def get_student_by_user_id(user_id):
    try:
        return Student.objects.get(user__id=user_id)
    except Student.DoesNotExist:
        return None

def get_all_students(grade_level=None):
    if grade_level:
        return Student.objects.filter(grade_level=grade_level)
    return Student.objects.all()

def get_all_students_for_parent(parent_user_id):
    """Return all students whose parent field is the given user."""
    return Student.objects.filter(parent__id=parent_user_id)

# --------------------------
# Academic Services
# --------------------------
def get_student_grades(student_id):
    return Grade.objects.filter(student_id=student_id).order_by('-date_recorded')

def record_student_grade(student_id, subject, score, teacher_id):
    # Clean up any pre-existing duplicates first
    existing = Grade.objects.filter(student_id=student_id, subject=subject).order_by('-date_recorded')
    if existing.count() > 1:
        # Keep the most recent one, delete the rest
        keep = existing.first()
        existing.exclude(pk=keep.pk).delete()

    grade, created = Grade.objects.update_or_create(
        student_id=student_id,
        subject=subject,
        defaults={
            'score': score,
            'recorded_by_id': teacher_id,
        }
    )
    return grade

def get_student_attendance(student_id):
    return Attendance.objects.filter(student_id=student_id).order_by('-date')

def mark_student_attendance(student_id, date, status, teacher_id):
    # Update or create attendance record
    attendance, created = Attendance.objects.update_or_create(
        student_id=student_id,
        date=date,
        defaults={'status': status, 'marked_by_id': teacher_id}
    )
    return attendance

# --------------------------
# Communication Services
# --------------------------
def get_all_announcements():
    return Announcement.objects.all().order_by('-date_posted')

def get_upcoming_events():
    today = date.today()
    return Event.objects.filter(date__gte=today).order_by('date', 'time')
