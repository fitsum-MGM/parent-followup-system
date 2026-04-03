from django.urls import path
from students.view_controllers import StudentListView, StudentDetailView

urlpatterns = [
    path('', StudentListView.as_view(), name='student-list'),
    path('<int:pk>/', StudentDetailView.as_view(), name='student-detail'),
]
