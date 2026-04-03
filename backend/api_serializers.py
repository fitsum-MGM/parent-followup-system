from rest_framework import serializers
from users.models import User
from students.models import Student, ClassRoom
from academics.models import (
    AcademicYear, Subject, Timetable, ExamSchedule,
    DisciplinaryRecord, Attendance, Grade, BehaviorNote, GradeSubjectPlan,
    TeacherAssignment
)
from library.models import LibraryBook, BookLoan
from communication.models import Announcement, Event, Notification, Message

# ─── User Serializers ────────────────────────────────────────────────

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'first_name', 'last_name', 'email', 'role', 'phone_number', 'department', 'bio', 'is_active', 'date_joined']
        
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = User.objects.create_user(**validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance

class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate_current_password(self, value):
        if not self.context['request'].user.check_password(value):
            raise serializers.ValidationError("Current password is not correct.")
        return value

class ChangeUsernameSerializer(serializers.Serializer):
    password = serializers.CharField(required=True)
    new_username = serializers.CharField(required=True)

    def validate_password(self, value):
        if not self.context['request'].user.check_password(value):
            raise serializers.ValidationError("Incorrect password.")
        return value

    def validate_new_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)
    parent_id = serializers.IntegerField(write_only=True, required=False)
    grade_level = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'confirm_password', 'first_name', 'last_name', 'email', 'role', 'phone_number', 'department', 'parent_id', 'grade_level']

    def validate(self, data):
        if data.get('password') != data.get('confirm_password'):
            raise serializers.ValidationError({'confirm_password': 'Passwords do not match.'})
        return data

    def create(self, validated_data):
        parent_id = validated_data.pop('parent_id', None)
        grade_level = validated_data.pop('grade_level', None)
        validated_data.pop('confirm_password', None)
        
        user = User.objects.create_user(**validated_data)
        
        if user.role == 'STUDENT':
            parent = User.objects.filter(id=parent_id, role='PARENT').first() if parent_id else None
            Student.objects.create(
                user=user,
                parent=parent,
                grade_level=grade_level or 'Not Assigned'
            )
            
        return user

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # Add custom claims
        token['role'] = user.role
        token['username'] = user.username
        return token


# ─── Student / ClassRoom ─────────────────────────────────────────────

class ClassRoomSerializer(serializers.ModelSerializer):
    homeroom_teacher_name = serializers.SerializerMethodField()
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = ClassRoom
        fields = '__all__'

    def get_homeroom_teacher_name(self, obj):
        if obj.homeroom_teacher:
            return f"{obj.homeroom_teacher.first_name} {obj.homeroom_teacher.last_name}"
        return None

    def get_student_count(self, obj):
        return obj.students.count()

class StudentSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    classroom_name = serializers.SerializerMethodField()
    parent_name = serializers.SerializerMethodField()
    parent_id = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = '__all__'

    def get_classroom_name(self, obj):
        return obj.classroom.name if obj.classroom else obj.assigned_class

    def get_parent_name(self, obj):
        if obj.parent:
            return f"{obj.parent.first_name} {obj.parent.last_name}"
        return None

    def get_parent_id(self, obj):
        return obj.parent_id


class TeacherAssignmentSerializer(serializers.ModelSerializer):
    teacher_name = serializers.SerializerMethodField()
    classroom_name = serializers.SerializerMethodField()
    subject_name = serializers.SerializerMethodField()

    class Meta:
        model = TeacherAssignment
        fields = '__all__'

    def get_teacher_name(self, obj):
        return f"{obj.teacher.first_name} {obj.teacher.last_name}" if obj.teacher else None

    def get_classroom_name(self, obj):
        return obj.classroom.name if obj.classroom else None

    def get_subject_name(self, obj):
        return obj.subject.name if obj.subject else None


# ─── Academic Models ──────────────────────────────────────────────────

class AcademicYearSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicYear
        fields = '__all__'

class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = '__all__'

class TimetableSerializer(serializers.ModelSerializer):
    subject_name = serializers.SerializerMethodField()
    teacher_name = serializers.SerializerMethodField()
    classroom_name = serializers.SerializerMethodField()

    class Meta:
        model = Timetable
        fields = '__all__'

    def get_subject_name(self, obj):
        return obj.subject.name if obj.subject else None

    def get_teacher_name(self, obj):
        if obj.teacher:
            return f"{obj.teacher.first_name} {obj.teacher.last_name}"
        return None

    def get_classroom_name(self, obj):
        return obj.classroom.name if obj.classroom else None

class ExamScheduleSerializer(serializers.ModelSerializer):
    subject_name = serializers.SerializerMethodField()
    classroom_name = serializers.SerializerMethodField()

    class Meta:
        model = ExamSchedule
        fields = '__all__'

    def get_subject_name(self, obj):
        return obj.subject.name if obj.subject else None

    def get_classroom_name(self, obj):
        return obj.classroom.name if obj.classroom else None

class DisciplinaryRecordSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    issued_by_name = serializers.SerializerMethodField()

    class Meta:
        model = DisciplinaryRecord
        fields = '__all__'

    def get_student_name(self, obj):
        return f"{obj.student.user.first_name} {obj.student.user.last_name}"

    def get_issued_by_name(self, obj):
        if obj.issued_by:
            return f"{obj.issued_by.first_name} {obj.issued_by.last_name}"
        return None

class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Attendance
        fields = '__all__'

    def get_student_name(self, obj):
        return f"{obj.student.user.first_name} {obj.student.user.last_name}"

class GradeSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Grade
        fields = '__all__'

    def get_student_name(self, obj):
        return f"{obj.student.user.first_name} {obj.student.user.last_name}"

class BehaviorNoteSerializer(serializers.ModelSerializer):
    teacher_name = serializers.SerializerMethodField()

    class Meta:
        model = BehaviorNote
        fields = '__all__'

    def get_teacher_name(self, obj):
        if obj.teacher:
            return f"{obj.teacher.first_name} {obj.teacher.last_name}"
        return None


class GradeSubjectPlanSerializer(serializers.ModelSerializer):
    subjects = SubjectSerializer(many=True, read_only=True)
    subject_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Subject.objects.all(), write_only=True, source='subjects'
    )
    academic_year_name = serializers.SerializerMethodField()

    class Meta:
        model = GradeSubjectPlan
        fields = ['id', 'grade_level', 'semester', 'stream', 'academic_year',
                  'academic_year_name', 'subjects', 'subject_ids', 'created_at', 'updated_at']

    def get_academic_year_name(self, obj):
        return obj.academic_year.name if obj.academic_year else None

    def create(self, validated_data):
        subjects = validated_data.pop('subjects', [])
        plan = GradeSubjectPlan.objects.create(**validated_data)
        plan.subjects.set(subjects)
        return plan

    def update(self, instance, validated_data):
        subjects = validated_data.pop('subjects', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if subjects is not None:
            instance.subjects.set(subjects)
        return instance

# ─── Library ──────────────────────────────────────────────────────────

class LibraryBookSerializer(serializers.ModelSerializer):
    class Meta:
        model = LibraryBook
        fields = '__all__'

class BookLoanSerializer(serializers.ModelSerializer):
    book_title = serializers.SerializerMethodField()
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = BookLoan
        fields = '__all__'

    def get_book_title(self, obj):
        return obj.book.title

    def get_student_name(self, obj):
        return f"{obj.student.user.first_name} {obj.student.user.last_name}"

class StudentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['user', 'parent', 'grade_level', 'assigned_class', 'classroom', 'student_id_number', 'date_of_birth', 'gender']

# ─ Communication Serializers ─────────────────────────────────────────────────

class AnnouncementSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()

    class Meta:
        model = Announcement
        fields = '__all__'

    def get_author_name(self, obj):
        if obj.author:
            return f"{obj.author.first_name} {obj.author.last_name}"
        return None

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'

class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    recipient_name = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = '__all__'
        read_only_fields = ['sender']

    def get_sender_name(self, obj):
        return f"{obj.sender.first_name} {obj.sender.last_name}"

    def get_recipient_name(self, obj):
        return f"{obj.recipient.first_name} {obj.recipient.last_name}"
