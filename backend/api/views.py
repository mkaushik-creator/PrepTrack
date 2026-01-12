from django.utils.timezone import now
from django.utils.dateparse import parse_date
from django.shortcuts import get_object_or_404
from datetime import date, timedelta
import math
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Subject, Topic, StudySession, Progress, Plan
from .serializers import (
    UserSerializer, SubjectSerializer, TopicSerializer,
    StudySessionSerializer, ProgressSerializer, PlanSerializer
)

# === User Info ===
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# === Subjects ===
class SubjectListCreateView(generics.ListCreateAPIView):
    serializer_class = SubjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Subject.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SubjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = SubjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Subject.objects.filter(user=self.request.user)


# === Topics ===
class TopicListCreateView(generics.ListCreateAPIView):
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        subject_id = self.kwargs["subject_id"]
        return Topic.objects.filter(subject__id=subject_id, subject__user=self.request.user)

    def perform_create(self, serializer):
        subject_id = self.kwargs["subject_id"]
        subject = get_object_or_404(Subject, id=subject_id, user=self.request.user)
        serializer.save(subject=subject)


class TopicDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TopicSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Topic.objects.filter(subject__user=self.request.user)


# === Study Sessions ===
class StudySessionListCreateView(generics.ListCreateAPIView):
    serializer_class = StudySessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudySession.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class StudySessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = StudySessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return StudySession.objects.filter(user=self.request.user)


# === Progress ===
class ProgressListCreateView(generics.ListCreateAPIView):
    serializer_class = ProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Progress.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ProgressDetailView(generics.DestroyAPIView):
    serializer_class = ProgressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Progress.objects.filter(user=self.request.user)


# === Plan Generator ===
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_plan(request):
    # Inputs from frontend
    subject_ids = request.data.get("subject_ids", [])
    daily_hours = int(request.data.get("daily_hours", 2))
    deadline_date = parse_date(request.data.get("deadline_date"))

    if not subject_ids or not deadline_date:
        return Response({"error": "Missing subject_ids or deadline_date"}, status=400)

    today = date.today()
    days_available = (deadline_date - today).days
    if days_available <= 0:
        return Response({"error": "Deadline must be in the future"}, status=400)

    # Difficulty → hours mapping
    difficulty_hours = {"Easy": 1, "Medium": 2, "Hard": 3}

    def hours_for_topic(topic):
        return difficulty_hours.get(topic.difficulty, 1)

    # Get subjects + topics
    subjects = Subject.objects.filter(id__in=subject_ids, user=request.user)
    all_topics = Topic.objects.filter(subject__in=subjects).order_by("difficulty")

    # Calculate total required hours
    total_hours_needed = sum(hours_for_topic(t) for t in all_topics)
    total_capacity = days_available * daily_hours

    # If not enough hours → suggest new daily hours
    if total_hours_needed > total_capacity:
        needed_per_day = math.ceil(total_hours_needed / days_available)
        extra_hours = needed_per_day - daily_hours
        return Response({
            "error": (
                f"Not enough time to cover all topics. "
                f"Increase your daily limit by at least {extra_hours} hour(s) "
                f"(current: {daily_hours}, suggested: {needed_per_day})."
            )
        }, status=400)

    # Init schedule
    plan = []
    day_remaining = [daily_hours] * days_available
    day_idx = 0

    # Allocate topics
    for topic in all_topics:
        hours_needed = hours_for_topic(topic)

        while hours_needed > 0:
            if day_idx >= days_available:
                return Response({"error": "Ran out of days to schedule topics."}, status=400)

            available = day_remaining[day_idx]

            if available > 0:
                allocate = min(hours_needed, available)

                plan.append({
                    "date": (today + timedelta(days=day_idx)).isoformat(),
                    "subject": topic.subject.name,
                    "subject_id": topic.subject.id,
                    "topic": topic.title,
                    "difficulty": topic.difficulty,
                    "task": f"Study {topic.title} ({topic.difficulty})",
                    "hours": allocate
                })

                day_remaining[day_idx] -= allocate
                hours_needed -= allocate

                if day_remaining[day_idx] == 0:
                    day_idx += 1
            else:
                day_idx += 1

    return Response({"plan": plan})



# === Clear All Plans ===
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def clear_plans(request):
    Plan.objects.filter(user=request.user).delete()
    return Response({"status": "cleared"})


# === Plans ===
class PlanListCreateView(generics.ListCreateAPIView):
    serializer_class = PlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Plan.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class PlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Plan.objects.filter(user=self.request.user)


