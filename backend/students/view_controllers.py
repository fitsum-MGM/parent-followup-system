from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import RetrieveUpdateDestroyAPIView
from rest_framework.permissions import IsAuthenticated
from api_serializers import StudentSerializer, StudentCreateSerializer
import services


class StudentListView(APIView):
    """
    GET : List students. Parents see only their children; Students see only themselves; Admins/Teachers see all.
    POST: Admin creates a new student record.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == 'PARENT':
            students = services.get_all_students_for_parent(user.id)
        elif user.role == 'STUDENT':
            student = services.get_student_by_user_id(user.id)
            students = [student] if student else []
        elif user.role == 'TEACHER':
            from academics.models import TeacherAssignment
            from students.models import Student
            my_classroom_ids = TeacherAssignment.objects.filter(
                teacher=user, is_active=True
            ).values_list('classroom_id', flat=True).distinct()
            students = Student.objects.filter(classroom_id__in=my_classroom_ids).select_related('user', 'parent', 'classroom')
        else:
            grade = request.query_params.get('grade')
            students = services.get_all_students(grade_level=grade)

        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role not in ['ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = StudentCreateSerializer(data=request.data)
        if serializer.is_valid():
            student = serializer.save()
            return Response(StudentSerializer(student).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class StudentDetailView(RetrieveUpdateDestroyAPIView):
    """GET / PUT / DELETE a single student by PK."""
    serializer_class = StudentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        from students.models import Student
        return Student.objects.all()

    def update(self, request, *args, **kwargs):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        if request.user.role not in ['ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)
