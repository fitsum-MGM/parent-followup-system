from django.db import models
from users.models import User

class ClassRoom(models.Model):
    """Represents a class section like '9A', '10B', '11C'."""
    name = models.CharField(max_length=50, unique=True, help_text="e.g. 9A, 10B, 11C")
    grade_level = models.CharField(max_length=20, help_text="e.g. Grade 9, Grade 10")
    section = models.CharField(max_length=10, help_text="e.g. A, B, C")
    homeroom_teacher = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='homeroom_classes', limit_choices_to={'role': 'TEACHER'}
    )
    academic_year = models.CharField(max_length=20, default='2025/26', help_text="e.g. 2025/26")
    capacity = models.IntegerField(default=50)

    class Meta:
        ordering = ['grade_level', 'section']

    def __str__(self):
        return f"{self.name} ({self.academic_year})"

class Student(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile', limit_choices_to={'role': 'STUDENT'})
    parent = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='children', limit_choices_to={'role': 'PARENT'})
    grade_level = models.CharField(max_length=20)
    assigned_class = models.CharField(max_length=50, blank=True, null=True, help_text="Legacy text field")
    classroom = models.ForeignKey(ClassRoom, on_delete=models.SET_NULL, null=True, blank=True, related_name='students')
    student_id_number = models.CharField(max_length=30, blank=True, null=True, unique=True, help_text="School-issued student ID")
    date_of_birth = models.DateField(blank=True, null=True)
    gender = models.CharField(max_length=10, choices=(('M', 'Male'), ('F', 'Female')), blank=True, null=True)
    enrollment_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.first_name} {self.user.last_name} ({self.grade_level})"
