from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from api_serializers import (
    AnnouncementSerializer, EventSerializer,
    NotificationSerializer, MessageSerializer
)
import services


class AnnouncementListView(APIView):
    """All users can read announcements; only Admins/Teachers can create them."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        announcements = services.get_all_announcements()
        return Response(AnnouncementSerializer(announcements, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL', 'DEPARTMENT_HEAD', 'TEACHER']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = AnnouncementSerializer(data=request.data)
        if serializer.is_valid():
            announcement = serializer.save(author=request.user)
            return Response(AnnouncementSerializer(announcement).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AnnouncementDetailView(APIView):
    """View, update or delete a specific announcement."""
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        from communication.models import Announcement
        try:
            return Announcement.objects.get(pk=pk)
        except Announcement.DoesNotExist:
            return None

    def delete(self, request, pk):
        ann = self.get_object(pk)
        if not ann:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
        
        if request.user.role == 'ADMIN' or ann.author == request.user:
            ann.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        
        return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)


class EventListView(APIView):
    """All users can see events; only Admins can create them."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        events = services.get_upcoming_events()
        return Response(EventSerializer(events, many=True).data)

    def post(self, request):
        if request.user.role not in ['ADMIN', 'PRINCIPAL']:
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        serializer = EventSerializer(data=request.data)
        if serializer.is_valid():
            event = serializer.save(created_by=request.user)
            return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NotificationListView(APIView):
    """Get all notifications for the authenticated user."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from communication.models import Notification
        notifications = Notification.objects.filter(
            recipient=request.user
        ).order_by('-created_at')
        return Response(NotificationSerializer(notifications, many=True).data)

    def patch(self, request, pk):
        """Mark a notification as read."""
        from communication.models import Notification
        try:
            notif = Notification.objects.get(pk=pk, recipient=request.user)
            notif.is_read = True
            notif.save()
            return Response(NotificationSerializer(notif).data)
        except Notification.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)


class MessageListView(APIView):
    """Messages inbox/outbox for the authenticated user."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from communication.models import Message
        from django.db.models import Q
        messages = Message.objects.filter(
            Q(sender=request.user) | Q(recipient=request.user)
        ).order_by('-timestamp')
        return Response(MessageSerializer(messages, many=True).data)

    def post(self, request):
        serializer = MessageSerializer(data=request.data)
        if serializer.is_valid():
            message = serializer.save(sender=request.user)
            return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
