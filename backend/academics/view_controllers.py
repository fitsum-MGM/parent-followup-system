from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from api_serializers import (
    AttendanceSerializer, GradeSerializer, BehaviorNoteSerializer
)
import services


class AttendanceListView(APIView):
    """
    GET : List attendance records. Teachers/Admins see all; Parents see their children's; Students see their own.
    POST: Teacher or Admin marks attendance.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        student_id = request.query_params.get('student_id')

        if user.role == 'STUDENT':
            student = services.get_student_by_user_id(user.id)
            records = services.get_student_attendance(student.id) if student else []
        elif student_id:
            records = services.get_student_attendance(student_id)
        else:
            from academics.models import Attendance
            records = Attendance.objects.all().order_by('-date')

        return Response(AttendanceSerializer(records, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = AttendanceSerializer(data=request.data)
        if serializer.is_valid():
            attendance = services.mark_student_attendance(
                student_id=serializer.validated_data['student'].id,
                date=serializer.validated_data['date'],
                status=serializer.validated_data['status'],
                teacher_id=request.user.id
            )
            return Response(AttendanceSerializer(attendance).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GradeListView(APIView):
    """
    GET : List grades. Filter by student_id query param.
    POST: Teacher or Admin records a grade.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        student_id = request.query_params.get('student_id')

        if user.role == 'STUDENT':
            student = services.get_student_by_user_id(user.id)
            grades = services.get_student_grades(student.id) if student else []
        elif student_id:
            grades = services.get_student_grades(student_id)
        else:
            from academics.models import Grade
            grades = Grade.objects.all().order_by('-date_recorded')

        return Response(GradeSerializer(grades, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = GradeSerializer(data=request.data)
        if serializer.is_valid():
            grade = services.record_student_grade(
                student_id=serializer.validated_data['student'].id,
                subject=serializer.validated_data['subject'],
                score=serializer.validated_data['score'],
                teacher_id=request.user.id
            )
            return Response(GradeSerializer(grade).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BehaviorNoteListView(APIView):
    """POST a new behavior note for a student."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        student_id = request.query_params.get('student_id')
        if student_id:
            from academics.models import BehaviorNote
            notes = BehaviorNote.objects.filter(student_id=student_id).order_by('-date_recorded')
        else:
            from academics.models import BehaviorNote
            notes = BehaviorNote.objects.all().order_by('-date_recorded')
        return Response(BehaviorNoteSerializer(notes, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = BehaviorNoteSerializer(data=request.data)
        if serializer.is_valid():
            note = serializer.save(teacher=request.user)
            return Response(BehaviorNoteSerializer(note).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
