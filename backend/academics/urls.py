from django.urls import path
from view_controllers import (
    AttendanceListView, GradeListView, GradeDetailView, BehaviorNoteListView,
    SubjectListView, TimetableListView, TimetableDetailView, ExamScheduleListView, ExamScheduleDetailView,
    DisciplinaryRecordListView, AcademicYearListView, AcademicYearDetailView, ClassRoomListView,
    GradeSubjectPlanListView, GradeSubjectPlanDetailView,
    TeacherAssignmentListView, TeacherAssignmentDetailView,
)

urlpatterns = [
    path('attendance/', AttendanceListView.as_view(), name='attendance-list'),
    path('grades/', GradeListView.as_view(), name='grade-list'),
    path('grades/<int:pk>/', GradeDetailView.as_view(), name='grade-detail'),
    path('behavior/', BehaviorNoteListView.as_view(), name='behavior-list'),
    path('subjects/', SubjectListView.as_view(), name='subject-list'),
    path('timetable/', TimetableListView.as_view(), name='timetable-list'),
    path('timetable/<int:pk>/', TimetableDetailView.as_view(), name='timetable-detail'),
    path('exams/', ExamScheduleListView.as_view(), name='exam-schedule-list'),
    path('exams/<int:pk>/', ExamScheduleDetailView.as_view(), name='exam-schedule-detail'),
    path('disciplinary/', DisciplinaryRecordListView.as_view(), name='disciplinary-list'),
    path('academic-years/', AcademicYearListView.as_view(), name='academic-year-list'),
    path('academic-years/<int:pk>/', AcademicYearDetailView.as_view(), name='academic-year-detail'),
    path('classrooms/', ClassRoomListView.as_view(), name='classroom-list'),
    path('grade-subject-plans/', GradeSubjectPlanListView.as_view(), name='grade-subject-plan-list'),
    path('grade-subject-plans/<int:pk>/', GradeSubjectPlanDetailView.as_view(), name='grade-subject-plan-detail'),
    path('teacher-assignments/', TeacherAssignmentListView.as_view(), name='teacher-assignment-list'),
    path('teacher-assignments/<int:pk>/', TeacherAssignmentDetailView.as_view(), name='teacher-assignment-detail'),
]
