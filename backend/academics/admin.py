from django.contrib import admin
from .models import (
    AcademicYear, Subject, Timetable, ExamSchedule,
    DisciplinaryRecord, Attendance, Grade, BehaviorNote
)

@admin.register(AcademicYear)
class AcademicYearAdmin(admin.ModelAdmin):
    list_display = ('name', 'start_date', 'end_date', 'is_current')

@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'department', 'credit_hours', 'is_active')
    list_filter = ('department', 'is_active')

@admin.register(Timetable)
class TimetableAdmin(admin.ModelAdmin):
    list_display = ('classroom', 'subject', 'teacher', 'day', 'start_time', 'end_time')
    list_filter = ('day', 'classroom')

@admin.register(ExamSchedule)
class ExamScheduleAdmin(admin.ModelAdmin):
    list_display = ('subject', 'classroom', 'exam_type', 'date', 'start_time')
    list_filter = ('exam_type',)

@admin.register(DisciplinaryRecord)
class DisciplinaryRecordAdmin(admin.ModelAdmin):
    list_display = ('student', 'severity', 'issued_by', 'date_issued', 'parent_notified')
    list_filter = ('severity',)

@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ('student', 'date', 'status', 'marked_by')
    list_filter = ('status', 'date')

@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    list_display = ('student', 'subject', 'score', 'date_recorded', 'recorded_by')

@admin.register(BehaviorNote)
class BehaviorNoteAdmin(admin.ModelAdmin):
    list_display = ('student', 'teacher', 'date_recorded')
