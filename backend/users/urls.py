from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from view_controllers import ProfileView, UserListView, CustomTokenObtainPairView, PublicParentListView, EnrollStudentView, UserDetailView, ChangePasswordView, ChangeUsernameView

urlpatterns = [
    path('profile/', ProfileView.as_view(), name='profile'),
    path('list/', UserListView.as_view(), name='user-list'),
    path('list/<int:pk>/', UserDetailView.as_view(), name='user-detail'),
    path('parents/', PublicParentListView.as_view(), name='parent-list'),
    path('enroll-student/', EnrollStudentView.as_view(), name='enroll-student'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('change-username/', ChangeUsernameView.as_view(), name='change-username'),
    path('login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
