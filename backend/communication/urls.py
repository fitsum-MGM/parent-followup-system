from django.urls import path
from communication.view_controllers import (
    AnnouncementListView, AnnouncementDetailView, EventListView,
    NotificationListView, MessageListView
)

urlpatterns = [
    path('announcements/', AnnouncementListView.as_view(), name='announcement-list'),
    path('announcements/<int:pk>/', AnnouncementDetailView.as_view(), name='announcement-detail'),
    path('events/', EventListView.as_view(), name='event-list'),
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
    path('notifications/<int:pk>/read/', NotificationListView.as_view(), name='notification-read'),
    path('messages/', MessageListView.as_view(), name='message-list'),
]
