from django.contrib import admin
from .models import ClassRoom, Student

@admin.register(ClassRoom)
class ClassRoomAdmin(admin.ModelAdmin):
    list_display = ('name', 'grade_level', 'section', 'homeroom_teacher', 'academic_year', 'capacity')
    list_filter = ('grade_level', 'academic_year')

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ('user', 'grade_level', 'classroom', 'student_id_number', 'gender', 'is_active')
    list_filter = ('grade_level', 'gender', 'is_active')
    search_fields = ('user__first_name', 'user__last_name', 'student_id_number')
