from rest_framework import generics, permissions
from .models import Attendance, Grade, BehaviorNote
from .api_serializers import AttendanceSerializer, GradeSerializer, BehaviorNoteSerializer
from communication.services import send_ethio_telecom_sms

class AttendanceListView(generics.ListCreateAPIView):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        attendance = serializer.save(marked_by=self.request.user)
        
        # Trigger SMS if Student is ABSENT
        if attendance.status == 'ABSENT' and attendance.student.parent:
            parent_phone = attendance.student.parent.phone_number
            msg = f"Alert from School Platform: Your child {attendance.student.user.first_name} was marked ABSENT today ({attendance.date})."
            send_ethio_telecom_sms(parent_phone, msg)

class GradeListView(generics.ListCreateAPIView):
    queryset = Grade.objects.all()
    serializer_class = GradeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        grade = serializer.save(recorded_by=self.request.user)

        # Trigger SMS on new grade
        if grade.student.parent:
            parent_phone = grade.student.parent.phone_number
            msg = f"School Platform: A new grade ({grade.score}) for {grade.subject} has been recorded for {grade.student.user.first_name}."
            send_ethio_telecom_sms(parent_phone, msg)

class BehaviorNoteListView(generics.ListCreateAPIView):
    queryset = BehaviorNote.objects.all()
    serializer_class = BehaviorNoteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)
