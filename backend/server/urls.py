"""
URL configuration for Tana Hayk General Secondary School Platform.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from view_controllers import SchoolProfileView, PublicStatsView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/users/', include('users.urls')),
    path('api/students/', include('students.urls')),
    path('api/academics/', include('academics.urls')),
    path('api/communication/', include('communication.urls')),
    path('api/library/', include('library.urls')),
    path('api/school/profile/', SchoolProfileView.as_view(), name='school-profile'),
    path('api/school/stats/', PublicStatsView.as_view(), name='school-stats'),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
