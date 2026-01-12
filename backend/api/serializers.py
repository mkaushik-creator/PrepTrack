from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Subject, Topic, StudySession, Progress, Plan

# === User ===
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "first_name"]


# === Subject ===
class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ["id", "name"]


# === Topic ===
class TopicSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)

    class Meta:
        model = Topic
        fields = ["id", "title", "difficulty", "estimated_hours", "subject", "subject_name"]
        read_only_fields = ["id", "subject_name"]


# === Study Session ===
class StudySessionSerializer(serializers.ModelSerializer):
    topic_name = serializers.CharField(source="topic.title", read_only=True)
    subject_name = serializers.CharField(source="topic.subject.name", read_only=True)

    class Meta:
        model = StudySession
        fields = ["id", "topic", "topic_name", "subject_name", "date", "status"]
        read_only_fields = ["id", "topic_name", "subject_name"]


# === Progress ===
class ProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Progress
        fields = ["id", "completed_sessions", "total_sessions"]


# === Plan ===
class PlanSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source="subject.name", read_only=True)

    class Meta:
        model = Plan
        fields = ["id", "user", "subject", "subject_name", "date", "hours", "task", "completed"]
        read_only_fields = ["id", "user", "subject_name"]
