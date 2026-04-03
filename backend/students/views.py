from rest_framework import generics, permissions
from .models import Student
from .transport_models import TransportRecord
from .api_serializers import StudentSerializer, TransportRecordSerializer

class StudentListView(generics.ListCreateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PARENT':
            return Student.objects.filter(parent=user)
        elif user.role == 'STUDENT':
            return Student.objects.filter(user=user)
        return self.queryset

class TransportRecordListView(generics.ListCreateAPIView):
    queryset = TransportRecord.objects.all()
    serializer_class = TransportRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PARENT':
            return TransportRecord.objects.filter(student__parent=user)
        return self.queryset
