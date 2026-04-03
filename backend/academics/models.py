from django.db import models
from students.models import Student
from users.models import User

class AcademicYear(models.Model):
    """Academic year and semester tracking."""
    name = models.CharField(max_length=30, unique=True, help_text="e.g. 2025/26")
    start_date = models.DateField()
    end_date = models.DateField()
    is_current = models.BooleanField(default=False)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return self.name

class Subject(models.Model):
    """Master subject list for the school."""
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, blank=True, null=True, help_text="e.g. MATH101, ENG201")
    department = models.CharField(max_length=100, blank=True, null=True, help_text="e.g. Natural Science, Social Science")
    credit_hours = models.IntegerField(default=3)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})" if self.code else self.name

class Timetable(models.Model):
    """Weekly class schedule."""
    DAY_CHOICES = (
        ('MON', 'Monday'), ('TUE', 'Tuesday'), ('WED', 'Wednesday'),
        ('THU', 'Thursday'), ('FRI', 'Friday'), ('SAT', 'Saturday'),
    )
    classroom = models.ForeignKey('students.ClassRoom', on_delete=models.CASCADE, related_name='timetable_entries')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='timetable_entries')
    teacher = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, limit_choices_to={'role': 'TEACHER'}, related_name='timetable_entries')
    day = models.CharField(max_length=3, choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    room_number = models.CharField(max_length=20, blank=True, null=True, help_text="Physical room, e.g. Room 12")

    class Meta:
        ordering = ['day', 'start_time']
        unique_together = ('classroom', 'day', 'start_time')

    def __str__(self):
        return f"{self.classroom} - {self.subject} ({self.day} {self.start_time})"

class ExamSchedule(models.Model):
    """Exam dates for each subject and class."""
    EXAM_TYPE_CHOICES = (
        ('MIDTERM', 'Midterm'), ('FINAL', 'Final'), ('QUIZ', 'Quiz'), ('TEST', 'Test'),
    )
    classroom = models.ForeignKey('students.ClassRoom', on_delete=models.CASCADE, related_name='exam_schedules')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='exam_schedules')
    exam_type = models.CharField(max_length=10, choices=EXAM_TYPE_CHOICES, default='MID')
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField(blank=True, null=True)
    room_number = models.CharField(max_length=20, blank=True, null=True)
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['date', 'start_time']

    def __str__(self):
        return f"{self.subject} {self.exam_type} — {self.date}"

class DisciplinaryRecord(models.Model):
    """Formal disciplinary actions."""
    SEVERITY_CHOICES = (
        ('WARNING', 'Warning'), ('MINOR', 'Minor'), ('MAJOR', 'Major'), ('SUSPENSION', 'Suspension'),
    )
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='disciplinary_records')
    issued_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='issued_disciplinary')
    severity = models.CharField(max_length=15, choices=SEVERITY_CHOICES, default='WARNING')
    description = models.TextField()
    action_taken = models.TextField(blank=True, null=True)
    date_issued = models.DateTimeField(auto_now_add=True)
    parent_notified = models.BooleanField(default=False)

    class Meta:
        ordering = ['-date_issued']

    def __str__(self):
        return f"{self.severity} for {self.student} on {self.date_issued.date()}"

# ─── Existing Models (preserved) ──────────────────────────────────────────────

class Attendance(models.Model):
    STATUS_CHOICES = (
        ('PRESENT', 'Present'),
        ('ABSENT', 'Absent'),
        ('LATE', 'Late'),
    )
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='attendance_records')
    date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    marked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, limit_choices_to={'role': 'TEACHER'})

    class Meta:
        unique_together = ('student', 'date')

    def __str__(self):
        return f"{self.student} - {self.date} - {self.status}"

class Grade(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='grades')
    subject = models.CharField(max_length=100)
    subject_ref = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name='grades')
    score = models.FloatField()
    max_score = models.FloatField(default=100)
    semester = models.CharField(max_length=20, blank=True, null=True, help_text="e.g. Semester 1, Semester 2")
    date_recorded = models.DateField(auto_now_add=True)
    recorded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, limit_choices_to={'role': 'TEACHER'})

    def __str__(self):
        return f"{self.student} - {self.subject}: {self.score}"

class BehaviorNote(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='behavior_notes')
    teacher = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, limit_choices_to={'role': 'TEACHER'})
    description = models.TextField()
    date_recorded = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Note for {self.student} by {self.teacher} on {self.date_recorded.date()}"


class TeacherAssignment(models.Model):
    """
    Formal teacher-to-classroom assignments.
    HOMEROOM = 'Name Caller' — takes attendance, can file all grades.
    COURSE   = 'Course Teacher' — files grades for their assigned subject only.
    Both types can access students for disciplinary, behavior, messages.
    Managed by Admin and Principal.
    """
    ROLE_CHOICES = (
        ('HOMEROOM', 'Homeroom / Name Caller'),
        ('COURSE', 'Course Teacher'),
    )
    teacher = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='teaching_assignments',
        limit_choices_to={'role': 'TEACHER'}
    )
    classroom = models.ForeignKey(
        'students.ClassRoom', on_delete=models.CASCADE, related_name='teacher_assignments'
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    subject = models.ForeignKey(
        Subject, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='teacher_assignments',
        help_text="Required for COURSE role, null for HOMEROOM"
    )
    academic_year = models.ForeignKey(
        AcademicYear, on_delete=models.SET_NULL, null=True, blank=True
    )
    assigned_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='made_assignments'
    )
    assigned_date = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['classroom', 'role', 'subject']
        unique_together = ('teacher', 'classroom', 'role', 'subject')

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.role == 'COURSE' and not self.subject:
            raise ValidationError("COURSE assignments require a subject.")
        if self.role == 'HOMEROOM':
            existing = TeacherAssignment.objects.filter(
                classroom=self.classroom, role='HOMEROOM', is_active=True
            ).exclude(pk=self.pk)
            if existing.exists():
                raise ValidationError(
                    f"Classroom {self.classroom} already has an active homeroom teacher: "
                    f"{existing.first().teacher.first_name} {existing.first().teacher.last_name}. "
                    "Deactivate the current assignment first."
                )

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        subj = f" ({self.subject.name})" if self.subject else ""
        return f"{self.teacher.first_name} → {self.classroom.name} [{self.role}]{subj}"


class GradeSubjectPlan(models.Model):
    """Subjects assigned to a grade level for a given semester/stream by the Registrar."""
    GRADE_CHOICES = [(str(g), f"Grade {g}") for g in range(1, 13)]
    SEMESTER_CHOICES = [('1', 'Semester 1'), ('2', 'Semester 2')]
    STREAM_CHOICES = [
        ('', 'N/A (Grades 1–10)'),
        ('NATURAL', 'Natural Science'),
        ('SOCIAL', 'Social Science'),
    ]

    grade_level = models.CharField(max_length=10, choices=GRADE_CHOICES)
    semester = models.CharField(max_length=1, choices=SEMESTER_CHOICES, default='1')
    stream = models.CharField(max_length=10, choices=STREAM_CHOICES, blank=True, default='',
                              help_text="Only applicable for Grade 11 and 12")
    academic_year = models.ForeignKey(AcademicYear, on_delete=models.CASCADE,
                                      related_name='subject_plans', null=True, blank=True)
    subjects = models.ManyToManyField(Subject, related_name='grade_plans', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['grade_level', 'semester', 'stream']
        unique_together = ('grade_level', 'semester', 'stream', 'academic_year')

    def __str__(self):
        stream_str = f" ({self.get_stream_display()})" if self.stream else ""
        return f"Grade {self.grade_level}{stream_str} — Sem {self.semester}"
