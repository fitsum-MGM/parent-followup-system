from rest_framework import serializers
from .models import Announcement, Event, Notification, Message
from users.api_serializers import UserSerializer

class AnnouncementSerializer(serializers.ModelSerializer):
    author_details = UserSerializer(source='author', read_only=True)

    class Meta:
        model = Announcement
        fields = ('id', 'title', 'content', 'date_posted', 'author', 'author_details')

class EventSerializer(serializers.ModelSerializer):
    creator_details = UserSerializer(source='created_by', read_only=True)

    class Meta:
        model = Event
        fields = ('id', 'title', 'description', 'date', 'time', 'created_by', 'creator_details')

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'recipient', 'message', 'created_at', 'is_read', 'type')

class MessageSerializer(serializers.ModelSerializer):
    sender_details = UserSerializer(source='sender', read_only=True)
    recipient_details = UserSerializer(source='recipient', read_only=True)

    class Meta:
        model = Message
        fields = ('id', 'sender', 'sender_details', 'recipient', 'recipient_details', 'content', 'timestamp', 'is_read')
        read_only_fields = ['sender']
