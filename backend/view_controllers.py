from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from api_serializers import (
    UserSerializer, RegisterSerializer, StudentSerializer,
    AttendanceSerializer, GradeSerializer, BehaviorNoteSerializer,
    SubjectSerializer, TimetableSerializer, ExamScheduleSerializer,
    DisciplinaryRecordSerializer, AcademicYearSerializer, ClassRoomSerializer,
    LibraryBookSerializer, BookLoanSerializer, ChangePasswordSerializer, ChangeUsernameSerializer,
    GradeSubjectPlanSerializer, TeacherAssignmentSerializer
)
from rest_framework import generics
import services

# ─── Public Landing Page Views ────────────────────────────────────────

class PublicStatsView(APIView):
    """GET: Return aggregate counts for the Landing Page."""
    permission_classes = []

    def get(self, request):
        from users.models import User
        from students.models import ClassRoom
        
        student_count = User.objects.filter(role='STUDENT', is_active=True).count()
        teacher_count = User.objects.filter(role='TEACHER', is_active=True).count()
        classroom_count = ClassRoom.objects.count()
        
        return Response({
            'students': student_count,
            'teachers': teacher_count,
            'classrooms': classroom_count
        })

# ─── User Views ───────────────────────────────────────────────────────

from rest_framework_simplejwt.views import TokenObtainPairView
from api_serializers import CustomTokenObtainPairSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(APIView):
    """POST: Register a new user."""
    permission_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    """GET/PUT: Get or update the authenticated user's profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserListView(APIView):
    """GET: List all users (any authenticated user, for messaging). POST: Create user (admin/principal only)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        role = request.query_params.get('role')
        users = services.get_all_users(role=role)
        return Response(UserSerializer(users, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        from users.models import User
        data = request.data
        try:
            user = User.objects.create_user(
                username=data['username'],
                password=data['password'],
                first_name=data.get('first_name', ''),
                last_name=data.get('last_name', ''),
                email=data.get('email', ''),
                phone_number=data.get('phone_number', ''),
                role=data.get('role', 'STUDENT')
            )
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UserDetailView(generics.RetrieveUpdateDestroyAPIView):
    from users.models import User
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            return Response({"detail": "Password updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ChangeUsernameView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangeUsernameSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = request.user
            user.username = serializer.validated_data['new_username']
            user.save()
            return Response({"detail": "Username updated successfully."}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── School Profile (Public) ──────────────────────────────────────────

class SchoolProfileView(APIView):
    """GET school branding info — public, no auth needed."""
    permission_classes = []

    def get(self, request):
        return Response({
            'name': getattr(settings, 'SCHOOL_NAME', 'School'),
            'short_name': getattr(settings, 'SCHOOL_SHORT_NAME', 'School'),
            'motto': getattr(settings, 'SCHOOL_MOTTO', ''),
            'established': getattr(settings, 'SCHOOL_ESTABLISHED', None),
            'city': getattr(settings, 'SCHOOL_CITY', ''),
            'country': getattr(settings, 'SCHOOL_COUNTRY', ''),
        })

class PublicParentListView(APIView):
    """GET: List parent info for registration/enrollment dropdown."""
    permission_classes = []

    def get(self, request):
        from users.models import User
        parents = User.objects.filter(role='PARENT')
        data = [{'id': p.id, 'first_name': p.first_name, 'last_name': p.last_name, 'phone_number': p.phone_number or ''} for p in parents]
        return Response(data)

class EnrollStudentView(APIView):
    """POST: Registrar or Admin enrolls a Student, linking to an existing Parent or creating a new one."""
    from rest_framework.permissions import IsAuthenticated
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from users.models import User
        if request.user.role not in ['ADMIN', 'REGISTRAR']:
            return Response({'detail': 'Permission denied.'}, status=403)
        
        data = request.data
        existing_parent_id = data.get('existing_parent_id')
        created_parent = False
        
        # ── Step 0: Pre-validate Usernames & Emails ────────────────
        if not existing_parent_id:
            parent_user = data.get('parent_username')
            parent_email = data.get('parent_email')
            if parent_user and User.objects.filter(username=parent_user).exists():
                return Response({'detail': f'Parent username "{parent_user}" is already taken.'}, status=400)
            if parent_email and User.objects.filter(email=parent_email).exists():
                return Response({'detail': f'Parent email "{parent_email}" is already in use.'}, status=400)

        student_user_name = data.get('student_username')
        if student_user_name and User.objects.filter(username=student_user_name).exists():
            return Response({'detail': f'Student username "{student_user_name}" is already taken.'}, status=400)

        # ── Step 1: Resolve Parent ────────────────────────────────
        if existing_parent_id:
            # Link to an existing parent (adding another child)
            try:
                parent = User.objects.get(id=existing_parent_id, role='PARENT')
            except User.DoesNotExist:
                return Response({'detail': 'Selected parent not found.'}, status=404)
        else:
            # Create a new parent account (first child)
            required = ['parent_username', 'parent_password', 'parent_first_name', 'parent_last_name']
            missing = [f for f in required if not data.get(f)]
            if missing:
                return Response({'detail': f'Missing parent fields: {", ".join(missing)}'}, status=400)
            try:
                parent = User.objects.create_user(
                    username=data['parent_username'],
                    password=data['parent_password'],
                    first_name=data['parent_first_name'],
                    last_name=data['parent_last_name'],
                    phone_number=data.get('parent_phone', ''),
                    email=data.get('parent_email', ''),
                    role='PARENT'
                )
                created_parent = True
            except Exception as e:
                return Response({'detail': f'Error creating parent account: {str(e)}'}, status=400)

        # ── Step 2: Create Student ────────────────────────────────
        try:
            student_user = User.objects.create_user(
                username=data['student_username'],
                password=data['student_password'],
                first_name=data['student_first_name'],
                last_name=data['student_last_name'],
                role='STUDENT'
            )
            from students.models import Student, ClassRoom
            # Look up the ClassRoom FK from the assigned_class name
            assigned_class_name = data.get('assigned_class')
            classroom_obj = None
            if assigned_class_name:
                classroom_obj = ClassRoom.objects.filter(name=assigned_class_name).first()

            Student.objects.create(
                user=student_user,
                parent=parent,
                grade_level=data.get('grade_level', 'Not Assigned'),
                gender=data.get('gender'),
                date_of_birth=data.get('date_of_birth') or None,
                assigned_class=assigned_class_name,
                classroom=classroom_obj,
                student_id_number=data.get('student_id_number')
            )
        except Exception as e:
            # Rollback: only delete parent if we just created them
            if created_parent:
                parent.delete()
            return Response({'detail': f'Error creating student: {str(e)}'}, status=400)

        parent_name = f"{parent.first_name} {parent.last_name}"
        if existing_parent_id:
            msg = f'Student enrolled and linked to existing parent ({parent_name}).'
        else:
            msg = f'Student and new parent ({parent_name}) enrolled successfully.'
        return Response({'detail': msg}, status=201)

# ─── Academic Year ─────────────────────────────────────────────────────

class AcademicYearListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import AcademicYear
        years = AcademicYear.objects.all()
        return Response(AcademicYearSerializer(years, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AcademicYearSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AcademicYearDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        from academics.models import AcademicYear
        try:
            return AcademicYear.objects.get(pk=pk)
        except AcademicYear.DoesNotExist:
            return None

    def patch(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        year = self.get_object(pk)
        if not year:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AcademicYearSerializer(year, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        year = self.get_object(pk)
        if not year:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        year.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Grade Subject Plans ───────────────────────────────────────────────

class GradeSubjectPlanListView(APIView):
    """GET all plans / POST create a new plan."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import GradeSubjectPlan
        plans = GradeSubjectPlan.objects.prefetch_related('subjects').select_related('academic_year').all()
        # Optional filters
        grade = request.query_params.get('grade_level')
        semester = request.query_params.get('semester')
        stream = request.query_params.get('stream', None)
        year_id = request.query_params.get('academic_year')
        if grade:
            plans = plans.filter(grade_level=grade)
        if semester:
            plans = plans.filter(semester=semester)
        if stream is not None:
            plans = plans.filter(stream=stream)
        if year_id:
            plans = plans.filter(academic_year_id=year_id)
        return Response(GradeSubjectPlanSerializer(plans, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'REGISTRAR']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = GradeSubjectPlanSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GradeSubjectPlanDetailView(APIView):
    """PATCH (update subjects) / DELETE a plan."""
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        from academics.models import GradeSubjectPlan
        try:
            return GradeSubjectPlan.objects.get(pk=pk)
        except GradeSubjectPlan.DoesNotExist:
            return None

    def patch(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'REGISTRAR']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        plan = self.get_object(pk)
        if not plan:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = GradeSubjectPlanSerializer(plan, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'REGISTRAR']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        plan = self.get_object(pk)
        if not plan:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        plan.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Subjects ──────────────────────────────────────────────────────────

class SubjectListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import Subject
        subjects = Subject.objects.filter(is_active=True)
        dept = request.query_params.get('department')
        if dept:
            subjects = subjects.filter(department=dept)
        return Response(SubjectSerializer(subjects, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = SubjectSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── ClassRoom ─────────────────────────────────────────────────────────

class ClassRoomListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from students.models import ClassRoom
        classrooms = ClassRoom.objects.all()
        return Response(ClassRoomSerializer(classrooms, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ClassRoomSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Timetable ─────────────────────────────────────────────────────────

class TimetableListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import Timetable
        entries = Timetable.objects.all()
        classroom_id = request.query_params.get('classroom_id')
        teacher_id = request.query_params.get('teacher_id')
        if classroom_id:
            entries = entries.filter(classroom_id=classroom_id)
        if teacher_id:
            entries = entries.filter(teacher_id=teacher_id)
        # For students/parents: filter by their classroom
        if request.user.role == 'STUDENT':
            student = services.get_student_by_user_id(request.user.id)
            if student and student.classroom:
                entries = entries.filter(classroom=student.classroom)
            else:
                entries = entries.none()
        elif request.user.role == 'PARENT':
            children = request.user.children.all()
            student_id = request.query_params.get('student_id')
            if student_id:
                children = children.filter(id=student_id)
            classroom_ids = [c.classroom_id for c in children if c.classroom_id]
            entries = entries.filter(classroom_id__in=classroom_ids)
        elif request.user.role == 'TEACHER':
            entries = entries.filter(teacher=request.user)
        return Response(TimetableSerializer(entries, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = TimetableSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TimetableDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        from academics.models import Timetable
        try:
            return Timetable.objects.get(pk=pk)
        except Timetable.DoesNotExist:
            return None

    def put(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        timetable = self.get_object(pk)
        if not timetable:
            return Response(status=status.HTTP_404_NOT_FOUND)
            
        serializer = TimetableSerializer(timetable, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        timetable = self.get_object(pk)
        if not timetable:
            return Response(status=status.HTTP_404_NOT_FOUND)
            
        timetable.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Exam Schedule ─────────────────────────────────────────────────────

class ExamScheduleListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import ExamSchedule
        exams = ExamSchedule.objects.all()
        classroom_id = request.query_params.get('classroom_id')
        if classroom_id:
            exams = exams.filter(classroom_id=classroom_id)
        if request.user.role == 'STUDENT':
            student = services.get_student_by_user_id(request.user.id)
            if student and student.classroom:
                exams = exams.filter(classroom=student.classroom)
            else:
                exams = exams.none()
        elif request.user.role == 'PARENT':
            children = request.user.children.all()
            student_id = request.query_params.get('student_id')
            if student_id:
                children = children.filter(id=student_id)
            classroom_ids = [c.classroom_id for c in children if c.classroom_id]
            exams = exams.filter(classroom_id__in=classroom_ids)
        return Response(ExamScheduleSerializer(exams, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'TEACHER', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = ExamScheduleSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ExamScheduleDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        from academics.models import ExamSchedule
        try:
            return ExamSchedule.objects.get(pk=pk)
        except ExamSchedule.DoesNotExist:
            return None

    def put(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'TEACHER', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        exam = self.get_object(pk)
        if not exam:
            return Response(status=status.HTTP_404_NOT_FOUND)
            
        serializer = ExamScheduleSerializer(exam, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'TEACHER', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        exam = self.get_object(pk)
        if not exam:
            return Response(status=status.HTTP_404_NOT_FOUND)
            
        exam.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ─── Disciplinary Records ─────────────────────────────────────────────

class DisciplinaryRecordListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import DisciplinaryRecord
        records = DisciplinaryRecord.objects.all()
        if request.user.role == 'STUDENT':
            student = services.get_student_by_user_id(request.user.id)
            records = records.filter(student=student) if student else records.none()
        elif request.user.role == 'PARENT':
            children = request.user.children.all()
            student_id = request.query_params.get('student_id')
            records = records.filter(student__in=children)
            if student_id:
                records = records.filter(student_id=student_id)
        return Response(DisciplinaryRecordSerializer(records, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = DisciplinaryRecordSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(issued_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Library Books ─────────────────────────────────────────────────────

class LibraryBookListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from library.models import LibraryBook
        books = LibraryBook.objects.all()
        search = request.query_params.get('search')
        if search:
            books = books.filter(title__icontains=search) | books.filter(author__icontains=search)
        return Response(LibraryBookSerializer(books, many=True).data)

    def post(self, request):
        if request.user.role not in ['LIBRARIAN', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = LibraryBookSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(added_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Book Loans ────────────────────────────────────────────────────────

class BookLoanListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from library.models import BookLoan
        loans = BookLoan.objects.all()
        if request.user.role == 'STUDENT':
            student = services.get_student_by_user_id(request.user.id)
            loans = loans.filter(student=student) if student else loans.none()
        elif request.user.role == 'PARENT':
            children = request.user.children.all()
            student_id = request.query_params.get('student_id')
            loans = loans.filter(student__in=children)
            if student_id:
                loans = loans.filter(student_id=student_id)
        return Response(BookLoanSerializer(loans, many=True).data)

    def post(self, request):
        if request.user.role not in ['LIBRARIAN', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = BookLoanSerializer(data=request.data)
        if serializer.is_valid():
            # Reduce available copies
            book = serializer.validated_data['book']
            if book.available_copies <= 0:
                return Response({'detail': 'No copies available.'}, status=status.HTTP_400_BAD_REQUEST)
            book.available_copies -= 1
            book.save()
            serializer.save(issued_by=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class BookLoanReturnView(APIView):
    """PATCH to return a book loan."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, loan_id):
        if request.user.role not in ['LIBRARIAN', 'ADMIN']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        from library.models import BookLoan
        from django.utils import timezone
        try:
            loan = BookLoan.objects.get(id=loan_id)
        except BookLoan.DoesNotExist:
            return Response({'detail': 'Loan not found.'}, status=status.HTTP_404_NOT_FOUND)
        if loan.status == 'RETURNED':
            return Response({'detail': 'This book has already been returned.'}, status=status.HTTP_400_BAD_REQUEST)
        loan.status = 'RETURNED'
        loan.return_date = timezone.now().date()
        loan.save()
        loan.book.available_copies += 1
        loan.book.save()
        return Response(BookLoanSerializer(loan).data)


# ─── Existing Views (preserved) ───────────────────────────────────────

class AttendanceListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        student_id = request.query_params.get('student_id')

        if user.role == 'STUDENT':
            student = services.get_student_by_user_id(user.id)
            records = services.get_student_attendance(student.id) if student else []
        elif user.role == 'PARENT':
            children = user.children.all()
            from academics.models import Attendance
            records = Attendance.objects.filter(student__in=children)
            if student_id:
                records = records.filter(student_id=student_id)
            records = records.order_by('-date')
        elif student_id:
            records = services.get_student_attendance(student_id)
        else:
            from academics.models import Attendance
            records = Attendance.objects.all().order_by('-date')

        return Response(AttendanceSerializer(records, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN', 'PRINCIPAL']:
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
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        student_id = request.query_params.get('student_id')

        if user.role == 'STUDENT':
            student = services.get_student_by_user_id(user.id)
            grades = services.get_student_grades(student.id) if student else []
        elif user.role == 'PARENT':
            children = user.children.all()
            from academics.models import Grade
            grades = Grade.objects.filter(student__in=children)
            if student_id:
                grades = grades.filter(student_id=student_id)
            grades = grades.order_by('-date_recorded')
        elif student_id:
            grades = services.get_student_grades(student_id)
        else:
            from academics.models import Grade
            grades = Grade.objects.all().order_by('-date_recorded')

        return Response(GradeSerializer(grades, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN', 'DEPARTMENT_HEAD']:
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

class GradeDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role not in ['TEACHER', 'ADMIN', 'DEPARTMENT_HEAD']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        
        from academics.models import Grade
        try:
            grade = Grade.objects.get(pk=pk)
            # Optional: check if teacher is allowed to delete this specific grade
            grade.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Grade.DoesNotExist:
            return Response({'detail': 'Grade not found.'}, status=status.HTTP_404_NOT_FOUND)


class BehaviorNoteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import BehaviorNote
        student_id = request.query_params.get('student_id')
        if request.user.role == 'STUDENT':
            student = services.get_student_by_user_id(request.user.id)
            notes = BehaviorNote.objects.filter(student=student).order_by('-date_recorded') if student else BehaviorNote.objects.none()
        elif request.user.role == 'PARENT':
            children = request.user.children.all()
            notes = BehaviorNote.objects.filter(student__in=children)
            if student_id:
                notes = notes.filter(student_id=student_id)
            notes = notes.order_by('-date_recorded')
        elif student_id:
            notes = BehaviorNote.objects.filter(student_id=student_id).order_by('-date_recorded')
        else:
            notes = BehaviorNote.objects.all().order_by('-date_recorded')
        return Response(BehaviorNoteSerializer(notes, many=True).data)

    def post(self, request):
        if request.user.role not in ['TEACHER', 'ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = BehaviorNoteSerializer(data=request.data)
        if serializer.is_valid():
            note = serializer.save(teacher=request.user)
            return Response(BehaviorNoteSerializer(note).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ─── Teacher Assignments ──────────────────────────────────────────────

class TeacherAssignmentListView(APIView):
    """Manage teacher-to-classroom assignments (HOMEROOM / COURSE)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from academics.models import TeacherAssignment
        if request.user.role == 'TEACHER':
            assignments = TeacherAssignment.objects.filter(
                teacher=request.user, is_active=True
            ).select_related('classroom', 'subject', 'teacher')
        else:
            assignments = TeacherAssignment.objects.all().select_related(
                'classroom', 'subject', 'teacher'
            )
            classroom_id = request.query_params.get('classroom_id')
            teacher_id = request.query_params.get('teacher_id')
            if classroom_id:
                assignments = assignments.filter(classroom_id=classroom_id)
            if teacher_id:
                assignments = assignments.filter(teacher_id=teacher_id)
        return Response(TeacherAssignmentSerializer(assignments, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = TeacherAssignmentSerializer(data=request.data)
        if serializer.is_valid():
            try:
                serializer.save(assigned_by=request.user)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TeacherAssignmentDetailView(APIView):
    """PATCH (toggle active) / DELETE a teacher assignment."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        from academics.models import TeacherAssignment
        try:
            assignment = TeacherAssignment.objects.get(pk=pk)
        except TeacherAssignment.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        for key, value in request.data.items():
            if key in ('is_active',):
                setattr(assignment, key, value)
        assignment.save()
        return Response(TeacherAssignmentSerializer(assignment).data)

    def delete(self, request, pk):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        from academics.models import TeacherAssignment
        try:
            assignment = TeacherAssignment.objects.get(pk=pk)
        except TeacherAssignment.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        assignment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
