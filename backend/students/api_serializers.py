from rest_framework import serializers
from .models import Student
from .transport_models import TransportRecord
from users.api_serializers import UserSerializer

class StudentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    parent = UserSerializer(read_only=True)

    class Meta:
        model = Student
        fields = ('id', 'user', 'parent', 'grade_level', 'assigned_class')

class TransportRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.user.get_full_name', read_only=True)

    class Meta:
        model = TransportRecord
        fields = ('id', 'student', 'student_name', 'bus_route', 'check_in_time', 'check_out_time', 'date')
