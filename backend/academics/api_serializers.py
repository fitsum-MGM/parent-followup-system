from rest_framework import serializers
from .models import Attendance, Grade, BehaviorNote
from users.api_serializers import UserSerializer
from students.api_serializers import StudentSerializer

class AttendanceSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)
    marked_by_name = serializers.CharField(source='marked_by.get_full_name', read_only=True)

    class Meta:
        model = Attendance
        fields = ('id', 'student', 'student_details', 'date', 'status', 'marked_by', 'marked_by_name')

class GradeSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)

    class Meta:
        model = Grade
        fields = ('id', 'student', 'student_details', 'subject', 'score', 'date_recorded', 'recorded_by')

class BehaviorNoteSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)

    class Meta:
        model = BehaviorNote
        fields = ('id', 'student', 'student_details', 'teacher', 'description', 'date_recorded')
